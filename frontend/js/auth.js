const API_BASE = 'http://localhost:3000/api';

// Register form handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    // Show/hide farmer fields based on role selection
    const roleSelect = document.getElementById('role');
    const farmerFields = document.getElementById('farmerFields');
    
    roleSelect.addEventListener('change', function() {
        if (this.value === 'farmer') {
            farmerFields.style.display = 'block';
        } else {
            farmerFields.style.display = 'none';
        }
    });

    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        
        // Add farmer details if role is farmer
        if (data.role === 'farmer') {
            data.farmDetails = {
                farm_name: data.farm_name,
                farm_address: data.farm_address,
                aadhar_number: data.aadhar_number,
                bank_account_number: data.bank_account,
                bank_ifsc: data.bank_ifsc
            };
            // Remove individual farmer fields from main data
            delete data.farm_name;
            delete data.farm_address;
            delete data.aadhar_number;
            delete data.bank_account;
            delete data.bank_ifsc;
        }

        try {
            const response = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result.user));
                alert('Registration successful!');
                window.location.href = 'dashboard.html';
            } else {
                alert(result.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

// Login form handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result.user));
                alert('Login successful!');
                window.location.href = 'dashboard.html';
            } else {
                alert(result.message || 'Login failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
}
