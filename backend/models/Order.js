const db = require('../config/database');

class Order {
    static async create(orderData) {
        const { user_id, total_amount, shipping_address, city, state, pincode, phone, payment_method } = orderData;
        const [result] = await db.execute(
            'INSERT INTO orders (user_id, total_amount, shipping_address, city, state, pincode, phone, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [user_id, total_amount, shipping_address, city, state, pincode, phone, payment_method]
        );
        return result.insertId;
    }

    static async addOrderItem(orderItemData) {
        const { order_id, product_id, farmer_id, quantity, price, total } = orderItemData;
        await db.execute(
            'INSERT INTO order_items (order_id, product_id, farmer_id, quantity, price, total) VALUES (?, ?, ?, ?, ?, ?)',
            [order_id, product_id, farmer_id, quantity, price, total]
        );
    }

    static async findById(id) {
        const [rows] = await db.execute(
            'SELECT o.*, u.name as customer_name, u.email as customer_email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?',
            [id]
        );
        return rows[0];
    }

    static async getOrderItems(order_id) {
        const [rows] = await db.execute(
            'SELECT oi.*, p.name as product_name, p.image_url, u.name as farmer_name FROM order_items oi JOIN products p ON oi.product_id = p.id JOIN farmers f ON oi.farmer_id = f.id JOIN users u ON f.user_id = u.id WHERE oi.order_id = ?',
            [order_id]
        );
        return rows;
    }

    static async getUserOrders(user_id) {
        const [rows] = await db.execute(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [user_id]
        );
        return rows;
    }

    static async updateStatus(order_id, status) {
        await db.execute('UPDATE orders SET order_status = ? WHERE id = ?', [status, order_id]);
    }

    static async updatePaymentStatus(order_id, status, transaction_id = null) {
        await db.execute(
            'UPDATE orders SET payment_status = ?, transaction_id = ? WHERE id = ?',
            [status, transaction_id, order_id]
        );
    }

    static async getAllOrders() {
        const [rows] = await db.execute(
            'SELECT o.*, u.name as customer_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC'
        );
        return rows;
    }

    static async cancelOrder(order_id) {
        await db.execute('UPDATE orders SET order_status = ? WHERE id = ?', ['cancelled', order_id]);
    }
}

module.exports = Order;
