const API_BASE = 'http://localhost:3000/api';
let currentOrderTotal = 0;
let currentTransactionId = null;

// Load cart and user data on page load
async function loadCheckoutData() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    try {
        // Load cart
        const cartResponse = await fetch(`${API_BASE}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (cartResponse.ok) {
            const cart = await cartResponse.json();
            if (!cart || cart.length === 0) {
                alert('Your cart is empty');
                window.location.href = 'products.html';
                return;
            }
            displayCartSummary(cart);
        }

        // Load user profile for pre-filling address
        const profileResponse = await fetch(`${API_BASE}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (profileResponse.ok) {
            const user = await profileResponse.json();
            if (user.address) document.getElementById('shipping_address').value = user.address;
            if (user.city) document.getElementById('city').value = user.city;
            if (user.state) document.getElementById('state').value = user.state;
            if (user.pincode) document.getElementById('pincode').value = user.pincode;
            if (user.phone) document.getElementById('phone').value = user.phone;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Display cart summary
function displayCartSummary(cart) {
    let subtotal = 0;
    const summaryHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        return `
        <div class="summary-item">
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${itemTotal.toFixed(2)}</span>
        </div>
        `;
    }).join('');

    const deliveryFee = subtotal > 500 ? 0 : 50;
    const total = subtotal + deliveryFee;
    currentOrderTotal = total;

    document.getElementById('cartSummary').innerHTML = `
        ${summaryHTML}
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>₹${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Delivery Fee:</span>
            <span>${deliveryFee === 0 ? 'FREE' : '₹' + deliveryFee.toFixed(2)}</span>
        </div>
        <div class="summary-row total">
            <span>Total:</span>
            <span>₹${total.toFixed(2)}</span>
        </div>
    `;
}

// Handle checkout form submission
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        // Get cart items
        try {
            const cartResponse = await fetch(`${API_BASE}/cart`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!cartResponse.ok) {
                alert('Error loading cart');
                return;
            }

            const cart = await cartResponse.json();
            const items = cart.map(item => ({
                product_id: item.product_id,
                quantity: item.quantity
            }));

            const orderData = {
                items,
                ...data
            };

            const response = await fetch(`${API_BASE}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                const result = await response.json();
                alert('Order placed successfully!');
                window.location.href = 'dashboard.html';
            } else {
                const result = await response.json();
                alert(result.message || 'Failed to place order');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

// Handle payment method change
function handlePaymentMethodChange() {
    const paymentMethod = document.getElementById('payment_method').value;
    const upiSection = document.getElementById('upiPaymentSection');
    const placeOrderBtn = document.querySelector('.btn-primary.btn-full');

    if (paymentMethod === 'upi') {
        upiSection.style.display = 'block';
        placeOrderBtn.style.display = 'none';
    } else {
        upiSection.style.display = 'none';
        placeOrderBtn.style.display = 'block';
    }
}

// Pay with UPI
async function payWithUPI(app) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to continue');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/payments/upi-link`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                amount: currentOrderTotal,
                orderId: 'ORD' + Date.now(),
                customerName: 'Customer'
            })
        });

        if (response.ok) {
            const data = await response.json();
            currentTransactionId = data.transactionId;

            // Show QR code section
            const qrSection = document.getElementById('qrCodeSection');
            qrSection.style.display = 'block';

            // Generate QR code
            generateQRCode(data.paymentLinks.qrCode);

            // Open UPI app based on selection
            let upiLink;
            switch(app) {
                case 'phonepe':
                    upiLink = data.paymentLinks.phonepe;
                    break;
                case 'paytm':
                    upiLink = data.paymentLinks.paytm;
                    break;
                case 'gpay':
                    upiLink = data.paymentLinks.generic;
                    break;
                default:
                    upiLink = data.paymentLinks.generic;
            }

            // Open UPI link (works on mobile)
            window.location.href = upiLink;
        } else {
            alert('Error generating payment link');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error initiating payment');
    }
}

// Generate QR Code
function generateQRCode(upiLink) {
    const qrCodeDiv = document.getElementById('qrCode');
    
    // Using a simple QR code generation via API
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
    
    qrCodeDiv.innerHTML = `
        <img src="${qrApiUrl}" alt="UPI QR Code" style="max-width: 200px; border: 2px solid #ddd; padding: 10px; border-radius: 8px;">
    `;
}

// Verify payment
async function verifyPayment() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to continue');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/payments/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                transactionId: currentTransactionId,
                amount: currentOrderTotal,
                paymentMethod: 'upi'
            })
        });

        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                alert('Payment verified successfully! Placing your order...');
                await placeOrderAfterPayment();
            } else {
                alert('Payment verification failed. Please try again.');
            }
        } else {
            alert('Error verifying payment');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error verifying payment');
    }
}

// Place order after successful payment
async function placeOrderAfterPayment() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const formData = new FormData(document.getElementById('checkoutForm'));
    const data = Object.fromEntries(formData.entries());
    data.payment_method = 'upi';

    try {
        const cartResponse = await fetch(`${API_BASE}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!cartResponse.ok) {
            alert('Error loading cart');
            return;
        }

        const cart = await cartResponse.json();
        const items = cart.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity
        }));

        const orderData = {
            items,
            ...data,
            transaction_id: currentTransactionId,
            payment_status: 'paid'
        };

        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            const result = await response.json();
            alert('Order placed successfully!');
            window.location.href = 'dashboard.html';
        } else {
            const result = await response.json();
            alert(result.message || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadCheckoutData();
});
