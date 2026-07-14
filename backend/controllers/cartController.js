const Cart = require('../models/Cart');

const cartController = {
    async getCart(req, res) {
        try {
            const cart = await Cart.getCart(req.user.id);
            res.json(cart);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async addToCart(req, res) {
        try {
            const { product_id, quantity } = req.body;
            
            if (!product_id) {
                return res.status(400).json({ message: 'Product ID is required' });
            }

            const cartId = await Cart.addToCart(req.user.id, product_id, quantity || 1);
            res.status(201).json({ message: 'Item added to cart', cartId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async updateCartItem(req, res) {
        try {
            const { id } = req.params;
            const { quantity } = req.body;
            
            if (!quantity || quantity < 0) {
                return res.status(400).json({ message: 'Invalid quantity' });
            }

            await Cart.updateCartItem(req.user.id, id, quantity);
            res.json({ message: 'Cart item updated' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async removeFromCart(req, res) {
        try {
            const { id } = req.params;
            await Cart.removeFromCart(req.user.id, id);
            res.json({ message: 'Item removed from cart' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async clearCart(req, res) {
        try {
            await Cart.clearCart(req.user.id);
            res.json({ message: 'Cart cleared' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = cartController;
