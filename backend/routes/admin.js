const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Farmer = require('../models/Farmer');

// Get all users
router.get('/users', auth, adminAuth, async (req, res) => {
    try {
        const users = await User.getAllUsers();
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all orders
router.get('/orders', auth, adminAuth, async (req, res) => {
    try {
        const orders = await Order.getAllOrders();
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get pending products for approval
router.get('/products/pending', auth, adminAuth, async (req, res) => {
    try {
        const products = await Product.getPendingProducts();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Approve product
router.put('/products/:id/approve', auth, adminAuth, async (req, res) => {
    try {
        await Product.approveProduct(req.params.id);
        res.json({ message: 'Product approved successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all farmers
router.get('/farmers', auth, adminAuth, async (req, res) => {
    try {
        const farmers = await Farmer.getAllFarmers();
        res.json(farmers);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
