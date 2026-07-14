const express = require('express');
const router = express.Router();
const { auth, farmerAuth } = require('../middleware/auth');
const crypto = require('crypto');

// Generate UPI payment link
router.post('/upi-link', auth, (req, res) => {
    try {
        const { amount, orderId, customerName } = req.body;
        
        // UPI parameters
        const upiId = process.env.UPI_ID || 'farmcart@upi';
        const merchantName = 'FarmCart';
        const transactionId = orderId || 'TXN' + Date.now();
        const transactionNote = `Payment for order ${orderId}`;
        
        // PhonePe UPI Link
        const phonepeLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&tr=${transactionId}&tn=${encodeURIComponent(transactionNote)}&cu=INR`;
        
        // Paytm UPI Link
        const paytmLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&tr=${transactionId}&tn=${encodeURIComponent(transactionNote)}&cu=INR`;
        
        // Generic UPI Link (works with any UPI app)
        const genericLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&tr=${transactionId}&tn=${encodeURIComponent(transactionNote)}&cu=INR`;
        
        res.json({
            success: true,
            paymentLinks: {
                phonepe: phonepeLink,
                paytm: paytmLink,
                generic: genericLink,
                qrCode: `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&tr=${transactionId}&tn=${encodeURIComponent(transactionNote)}&cu=INR`
            },
            transactionId,
            amount,
            upiId
        });
    } catch (error) {
        console.error('Error generating UPI link:', error);
        res.status(500).json({ success: false, message: 'Error generating payment link' });
    }
});

// Verify UPI payment (simplified - in production, use webhook from payment gateway)
router.post('/verify', auth, (req, res) => {
    try {
        const { transactionId, amount, paymentMethod } = req.body;
        
        // In production, verify with payment gateway API
        // For now, we'll simulate successful verification
        const isVerified = true;
        
        if (isVerified) {
            res.json({
                success: true,
                message: 'Payment verified successfully',
                transactionId,
                paymentMethod,
                amount,
                status: 'completed',
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment verification failed'
            });
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ success: false, message: 'Error verifying payment' });
    }
});

// Process payment
router.post('/process', auth, async (req, res) => {
    try {
        const { paymentMethod, amount, orderId, upiTransactionId } = req.body;
        
        if (paymentMethod === 'cod') {
            res.json({
                success: true,
                message: 'Cash on Delivery order placed',
                paymentMethod: 'cod',
                status: 'pending',
                orderId
            });
        } else if (paymentMethod === 'upi') {
            // Generate UPI payment link
            const upiId = process.env.UPI_ID || 'farmcart@upi';
            const merchantName = 'FarmCart';
            const transactionId = upiTransactionId || 'TXN' + Date.now();
            const transactionNote = `Payment for order ${orderId}`;
            
            const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&tr=${transactionId}&tn=${encodeURIComponent(transactionNote)}&cu=INR`;
            
            res.json({
                success: true,
                message: 'UPI payment initiated',
                paymentMethod: 'upi',
                paymentLink: upiLink,
                transactionId,
                amount,
                status: 'pending_payment',
                qrCode: upiLink
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({ success: false, message: 'Error processing payment' });
    }
});

router.get('/history', auth, (req, res) => {
    res.json({ message: 'Payment history coming soon' });
});

router.post('/withdraw', auth, farmerAuth, (req, res) => {
    res.json({ message: 'Withdrawal feature coming soon' });
});

module.exports = router;
