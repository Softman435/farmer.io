const API_BASE = 'http://localhost:3000/api';

// Get auth token
function getToken() {
    return localStorage.getItem('token');
}

// Get user data
function getUser() {
    return JSON.parse(localStorage.getItem('user') || '{}');
}

// Show tab content
function showTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    document.getElementById(tabId).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Load dashboard based on user role
async function loadDashboard() {
    const user = getUser();
    const token = getToken();
    
    if (!token || !user.id) {
        window.location.href = 'login.html';
        return;
    }

    // Update welcome message
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${user.name}!`;

    // Show appropriate dashboard based on role
    if (user.role === 'farmer') {
        document.getElementById('farmerDashboard').style.display = 'block';
        document.getElementById('dashboardTitle').textContent = 'Farmer Dashboard';
        loadFarmerProducts();
        loadFarmerOrders();
        loadFarmerEarnings();
        loadCategoriesForSelect();
    } else {
        document.getElementById('customerDashboard').style.display = 'block';
        document.getElementById('dashboardTitle').textContent = 'Customer Dashboard';
        loadCustomerOrders();
        loadUserProfile();
    }
}

// Load farmer's products
async function loadFarmerProducts() {
    try {
        const response = await fetch(`${API_BASE}/products/farmer/my-products`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const products = await response.json();
        
        const grid = document.getElementById('farmerProductsGrid');
        if (!products || products.length === 0) {
            grid.innerHTML = '<p>No products added yet.</p>';
            return;
        }

        grid.innerHTML = products.map(product => {
            // Check if image_url is a valid image URL
            const isValidImageUrl = product.image_url && 
                (product.image_url.match(/\.(jpeg|jpg|gif|png|webp)$/) || 
                 product.image_url.includes('unsplash.com') ||
                 product.image_url.includes('images.unsplash.com'));
            
            const imageDisplay = isValidImageUrl 
                ? `<img src="${product.image_url}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML='🥬'">`
                : '🥬';
            
            return `
            <div class="product-card">
                <div class="product-image">
                    ${imageDisplay}
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">₹${product.price}/${product.unit}</p>
                    <p>Quantity: ${product.quantity} ${product.unit}</p>
                    <p>Status: ${product.is_approved ? 'Approved' : 'Pending'}</p>
                    <button class="btn btn-secondary" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </div>
        `}).join('');
    } catch (error) {
        console.error('Error loading farmer products:', error);
    }
}

// Load categories for select dropdown
async function loadCategoriesForSelect() {
    try {
        const response = await fetch(`${API_BASE}/products/categories`);
        const categories = await response.json();
        
        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categorySelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Add product form handler
const addProductForm = document.getElementById('addProductForm');
if (addProductForm) {
    addProductForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${API_BASE}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert('Product added successfully!');
                this.reset();
                loadFarmerProducts();
                showTab('myProducts');
            } else {
                alert(result.message || 'Failed to add product');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

// Load farmer's orders
async function loadFarmerOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders/farmer/orders`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const orders = await response.json();
        
        const ordersList = document.getElementById('farmerOrdersList');
        if (!orders || orders.length === 0) {
            ordersList.innerHTML = '<p>No orders yet.</p>';
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span>Order #${order.order_id}</span>
                    <span class="order-status status-${order.order_status}">${order.order_status}</span>
                </div>
                <p>Product: ${order.product_name || 'Product'}</p>
                <p>Quantity: ${order.quantity}</p>
                <p>Total: ₹${order.total}</p>
                <p>Customer: ${order.customer_name || 'Customer'}</p>
                <p>Date: ${new Date(order.created_at).toLocaleDateString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading farmer orders:', error);
    }
}

// Load farmer earnings
async function loadFarmerEarnings() {
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const user = await response.json();
        
        if (user.farmerDetails && user.farmerDetails.wallet_balance) {
            document.getElementById('walletBalance').textContent = `₹${parseFloat(user.farmerDetails.wallet_balance).toFixed(2)}`;
        } else {
            document.getElementById('walletBalance').textContent = '₹0.00';
        }
    } catch (error) {
        console.error('Error loading earnings:', error);
        document.getElementById('walletBalance').textContent = '₹0.00';
    }
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.ok) {
            alert('Product deleted successfully');
            loadFarmerProducts();
        } else {
            alert('Failed to delete product');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Load customer orders
async function loadCustomerOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders/my-orders`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const orders = await response.json();
        
        const ordersList = document.getElementById('customerOrdersList');
        if (!orders || orders.length === 0) {
            ordersList.innerHTML = '<p>No orders yet.</p>';
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span>Order #${order.id}</span>
                    <span class="order-status status-${order.order_status}">${order.order_status}</span>
                </div>
                <p>Total: ₹${order.total_amount}</p>
                <p>Payment: ${order.payment_status}</p>
                <p>Date: ${new Date(order.created_at).toLocaleDateString()}</p>
                ${order.order_status !== 'cancelled' && order.order_status !== 'delivered' ? 
                    `<button class="btn btn-secondary" onclick="cancelOrder(${order.id})">Cancel Order</button>` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading customer orders:', error);
    }
}

// Cancel order
async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.ok) {
            alert('Order cancelled successfully');
            loadCustomerOrders();
        } else {
            alert('Failed to cancel order');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Load user profile
async function loadUserProfile() {
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const user = await response.json();
        
        // Fill profile form
        document.getElementById('profileName').value = user.name || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';
        document.getElementById('profileAddress').value = user.address || '';
        document.getElementById('profileCity').value = user.city || '';
        document.getElementById('profileState').value = user.state || '';
        document.getElementById('profilePincode').value = user.pincode || '';
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Update profile form handler
const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${API_BASE}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                alert('Profile updated successfully!');
                // Update local storage
                const user = getUser();
                user.name = data.name;
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                alert('Failed to update profile');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

// Show withdraw modal (placeholder)
function showWithdrawModal() {
    alert('Withdrawal feature coming soon - integrate with payment gateway');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
});
