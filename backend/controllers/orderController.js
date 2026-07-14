const Order = require('../models/Order');
const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

const orderController = {
    async createOrder(req, res) {
        try {
            const { items, shipping_address, city, state, pincode, phone, payment_method } = req.body;

            // Validation
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ message: 'At least one item is required' });
            }
            if (!shipping_address || shipping_address.trim() === '') {
                return res.status(400).json({ message: 'Shipping address is required' });
            }
            if (!city || city.trim() === '') {
                return res.status(400).json({ message: 'City is required' });
            }
            if (!state || state.trim() === '') {
                return res.status(400).json({ message: 'State is required' });
            }
            if (!pincode || pincode.trim() === '') {
                return res.status(400).json({ message: 'Pincode is required' });
            }
            if (!phone || phone.trim() === '') {
                return res.status(400).json({ message: 'Phone number is required' });
            }

            // Calculate total amount
            let total_amount = 0;
            const orderItems = [];

            for (const item of items) {
                if (!item.product_id || !item.quantity || item.quantity <= 0) {
                    return res.status(400).json({ message: 'Invalid item data' });
                }
                
                const product = await Product.findById(item.product_id);
                if (!product) {
                    return res.status(404).json({ message: `Product ${item.product_id} not found` });
                }
                const itemTotal = product.price * item.quantity;
                total_amount += itemTotal;

                orderItems.push({
                    product_id: item.product_id,
                    farmer_id: product.farmer_id,
                    quantity: item.quantity,
                    price: product.price,
                    total: itemTotal
                });
            }

            // Create order
            const orderId = await Order.create({
                user_id: req.user.id,
                total_amount,
                shipping_address,
                city,
                state,
                pincode,
                phone,
                payment_method
            });

            // Add order items
            for (const item of orderItems) {
                await Order.addOrderItem({
                    order_id: orderId,
                    ...item
                });

                // Update farmer wallet
                await Farmer.updateWallet(item.farmer_id, item.total * 0.9); // 90% goes to farmer
            }

            // Clear cart after successful order
            await Cart.clearCart(req.user.id);

            res.status(201).json({ message: 'Order created successfully', order_id: orderId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getOrderById(req, res) {
        try {
            const order = await Order.findById(req.params.id);
            if (!order) {
                return res.status(404).json({ message: 'Order not found' });
            }

            if (order.user_id !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }

            const items = await Order.getOrderItems(req.params.id);
            res.json({ ...order, items });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getUserOrders(req, res) {
        try {
            const orders = await Order.getUserOrders(req.user.id);
            res.json(orders);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async cancelOrder(req, res) {
        try {
            const order = await Order.findById(req.params.id);
            if (!order) {
                return res.status(404).json({ message: 'Order not found' });
            }

            if (order.user_id !== req.user.id) {
                return res.status(403).json({ message: 'Access denied' });
            }

            if (order.order_status === 'delivered' || order.order_status === 'cancelled') {
                return res.status(400).json({ message: 'Cannot cancel this order' });
            }

            await Order.cancelOrder(req.params.id);
            res.json({ message: 'Order cancelled successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getFarmerOrders(req, res) {
        try {
            const farmerData = await Farmer.findByUserId(req.user.id);
            if (!farmerData) {
                return res.status(403).json({ message: 'Farmer profile not found' });
            }

            const orders = await Farmer.getOrders(farmerData.id);
            res.json(orders);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = orderController;
