const API_BASE = 'http://localhost:3000/api';

// Load cart on page load
async function loadCart() {
    const token = localStorage.getItem('token');
    if (!token) {
        document.getElementById('cartItems').innerHTML = '<p>Please login to view your cart.</p>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const cart = await response.json();
            displayCart(cart);
        } else {
            document.getElementById('cartItems').innerHTML = '<p>Error loading cart.</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('cartItems').innerHTML = '<p>Error loading cart.</p>';
    }
}

// Display cart items
function displayCart(cart) {
    const cartItemsDiv = document.getElementById('cartItems');
    const cartSummaryDiv = document.getElementById('cartSummary');

    if (!cart || cart.length === 0) {
        cartItemsDiv.innerHTML = '<p>Your cart is empty.</p><a href="products.html" class="btn btn-primary">Continue Shopping</a>';
        cartSummaryDiv.style.display = 'none';
        return;
    }

    let subtotal = 0;
    const cartHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const isValidImageUrl = item.image_url && 
            (item.image_url.match(/\.(jpeg|jpg|gif|png|webp)$/) || 
             item.image_url.includes('unsplash.com') ||
             item.image_url.includes('images.unsplash.com'));
        
        const imageDisplay = isValidImageUrl 
            ? `<img src="${item.image_url}" alt="${item.name}" style="width:80px;height:80px;object-fit:cover;" onerror="this.parentElement.innerHTML='🥬'">`
            : '🥬';

        return `
        <div class="cart-item">
            <div class="cart-item-image">${imageDisplay}</div>
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>by ${item.farmer_name}</p>
                <p class="price">₹${item.price}/${item.unit}</p>
            </div>
            <div class="cart-item-quantity">
                <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
            <div class="cart-item-total">
                <p>₹${itemTotal.toFixed(2)}</p>
                <button class="btn btn-danger" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        </div>
        `;
    }).join('');

    cartItemsDiv.innerHTML = `<div class="cart-list">${cartHTML}</div>`;
    
    const deliveryFee = subtotal > 500 ? 0 : 50;
    const total = subtotal + deliveryFee;

    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('deliveryFee').textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`;
    document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
    cartSummaryDiv.style.display = 'block';
}

// Update quantity
async function updateQuantity(cartId, newQuantity) {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (newQuantity < 1) {
        removeFromCart(cartId);
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/cart/${cartId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ quantity: newQuantity })
        });

        if (response.ok) {
            loadCart();
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Remove from cart
async function removeFromCart(cartId) {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (!confirm('Are you sure you want to remove this item?')) return;

    try {
        const response = await fetch(`${API_BASE}/cart/${cartId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            loadCart();
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Proceed to checkout
function proceedToCheckout() {
    window.location.href = 'checkout.html';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadCart();
});
