const API_BASE = 'http://localhost:3000/api';

// Load products on page load
async function loadProducts(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters);
        const response = await fetch(`${API_BASE}/products?${queryParams}`);
        const products = await response.json();
        
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Display products in grid
function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<p>No products found.</p>';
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
                <p class="product-farmer">by ${product.farmer_name || 'Farmer'}</p>
                <p class="product-price">₹${product.price}/${product.unit}</p>
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
                    <button class="btn btn-secondary" onclick="addToWishlist(${product.id})">❤️</button>
                </div>
            </div>
        </div>
    `}).join('');
}

// Load categories
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE}/products/categories`);
        const categories = await response.json();
        
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categoryFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Apply filters
function applyFilters() {
    const filters = {
        category_id: document.getElementById('categoryFilter').value,
        search: document.getElementById('searchInput').value,
        min_price: document.getElementById('minPrice').value,
        max_price: document.getElementById('maxPrice').value
    };
    
    // Remove empty filters
    Object.keys(filters).forEach(key => {
        if (!filters[key]) delete filters[key];
    });
    
    loadProducts(filters);
}

// Add to cart
async function addToCart(productId) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to add items to cart');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ product_id: productId, quantity: 1 })
        });

        if (response.ok) {
            alert('Item added to cart!');
        } else {
            const result = await response.json();
            alert(result.message || 'Failed to add to cart');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Add to wishlist (placeholder)
function addToWishlist(productId) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to add items to wishlist');
        window.location.href = 'login.html';
        return;
    }
    alert('Wishlist feature coming soon!');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadCategories();
});
