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

// Load admin dashboard
async function loadAdminDashboard() {
    const user = getUser();
    const token = getToken();
    
    if (!token || !user.id) {
        window.location.href = 'login.html';
        return;
    }

    if (user.role !== 'admin') {
        alert('Access denied. Admin only.');
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('welcomeMessage').textContent = `Welcome Admin, ${user.name}!`;
    
    loadPendingProducts();
    loadAllProducts();
    loadAllUsers();
    loadAllOrders();
    loadAllFarmers();
}

// Load pending products
async function loadPendingProducts() {
    try {
        const response = await fetch(`${API_BASE}/admin/products/pending`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const products = await response.json();
        
        const list = document.getElementById('pendingProductsList');
        if (!products || products.length === 0) {
            list.innerHTML = '<p>No pending products.</p>';
            return;
        }

        list.innerHTML = products.map(product => {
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
                    <p class="product-farmer">by ${product.farmer_name || 'Farmer'}</p>
                    <p class="product-price">₹${product.price}/${product.unit}</p>
                    <p>Quantity: ${product.quantity} ${product.unit}</p>
                    <p>Category: ${product.category_name || 'N/A'}</p>
                    <p>Description: ${product.description || 'No description'}</p>
                    <div class="product-actions">
                        <button class="btn btn-primary" onclick="approveProduct(${product.id})">Approve</button>
                        <button class="btn btn-secondary" onclick="rejectProduct(${product.id})">Reject</button>
                    </div>
                </div>
            </div>
        `}).join('');
    } catch (error) {
        console.error('Error loading pending products:', error);
    }
}

// Load all products
async function loadAllProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        const products = await response.json();
        
        const list = document.getElementById('allProductsList');
        if (!products || products.length === 0) {
            list.innerHTML = '<p>No products found.</p>';
            return;
        }

        list.innerHTML = products.map(product => {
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
                    <p class="product-farmer">by ${product.farmer_name || 'Farmer'}</p>
                    <p class="product-price">₹${product.price}/${product.unit}</p>
                    <p>Status: ${product.is_approved ? 'Approved' : 'Pending'}</p>
                    <p>Available: ${product.is_available ? 'Yes' : 'No'}</p>
                </div>
            </div>
        `}).join('');
    } catch (error) {
        console.error('Error loading all products:', error);
    }
}

// Load all users
async function loadAllUsers() {
    try {
        const response = await fetch(`${API_BASE}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const users = await response.json();
        
        const list = document.getElementById('usersList');
        if (!users || users.length === 0) {
            list.innerHTML = '<p>No users found.</p>';
            return;
        }

        list.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #2c3e50; color: white;">
                        <th style="padding: 10px; text-align: left;">ID</th>
                        <th style="padding: 10px; text-align: left;">Name</th>
                        <th style="padding: 10px; text-align: left;">Email</th>
                        <th style="padding: 10px; text-align: left;">Role</th>
                        <th style="padding: 10px; text-align: left;">Status</th>
                        <th style="padding: 10px; text-align: left;">Created</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 10px;">${user.id}</td>
                            <td style="padding: 10px;">${user.name}</td>
                            <td style="padding: 10px;">${user.email}</td>
                            <td style="padding: 10px;">${user.role}</td>
                            <td style="padding: 10px;">${user.status}</td>
                            <td style="padding: 10px;">${new Date(user.created_at).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Load all orders
async function loadAllOrders() {
    try {
        const response = await fetch(`${API_BASE}/admin/orders`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const orders = await response.json();
        
        const list = document.getElementById('ordersList');
        if (!orders || orders.length === 0) {
            list.innerHTML = '<p>No orders found.</p>';
            return;
        }

        list.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span>Order #${order.id}</span>
                    <span class="order-status status-${order.order_status}">${order.order_status}</span>
                </div>
                <p>Customer: ${order.customer_name || 'Customer'}</p>
                <p>Total: ₹${order.total_amount}</p>
                <p>Payment: ${order.payment_status}</p>
                <p>Date: ${new Date(order.created_at).toLocaleDateString()}</p>
                <p>Address: ${order.shipping_address}, ${order.city}, ${order.state} - ${order.pincode}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Load all farmers
async function loadAllFarmers() {
    try {
        const response = await fetch(`${API_BASE}/admin/farmers`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        const farmers = await response.json();
        
        const list = document.getElementById('farmersList');
        if (!farmers || farmers.length === 0) {
            list.innerHTML = '<p>No farmers found.</p>';
            return;
        }

        list.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #2c3e50; color: white;">
                        <th style="padding: 10px; text-align: left;">ID</th>
                        <th style="padding: 10px; text-align: left;">Name</th>
                        <th style="padding: 10px; text-align: left;">Email</th>
                        <th style="padding: 10px; text-align: left;">Farm Name</th>
                        <th style="padding: 10px; text-align: left;">Wallet Balance</th>
                        <th style="padding: 10px; text-align: left;">Rating</th>
                        <th style="padding: 10px; text-align: left;">Verified</th>
                    </tr>
                </thead>
                <tbody>
                    ${farmers.map(farmer => `
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 10px;">${farmer.id}</td>
                            <td style="padding: 10px;">${farmer.name}</td>
                            <td style="padding: 10px;">${farmer.email}</td>
                            <td style="padding: 10px;">${farmer.farm_name || 'N/A'}</td>
                            <td style="padding: 10px;">₹${farmer.wallet_balance || 0}</td>
                            <td style="padding: 10px;">${farmer.rating || 0}/5</td>
                            <td style="padding: 10px;">${farmer.is_verified ? 'Yes' : 'No'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading farmers:', error);
    }
}

// Approve product
async function approveProduct(productId) {
    if (!confirm('Are you sure you want to approve this product?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/products/${productId}/approve`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.ok) {
            alert('Product approved successfully');
            loadPendingProducts();
            loadAllProducts();
        } else {
            alert('Failed to approve product');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Reject product (placeholder)
function rejectProduct(productId) {
    if (confirm('Are you sure you want to reject this product?')) {
        alert('Reject feature - would delete product from database');
        // Implement delete functionality if needed
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadAdminDashboard();
});
