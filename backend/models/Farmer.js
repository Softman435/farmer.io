const db = require('../config/database');

class Farmer {
    static async create(farmerData) {
        const { user_id, farm_name, farm_address, aadhar_number, bank_account_number, bank_ifsc } = farmerData;
        const [result] = await db.execute(
            'INSERT INTO farmers (user_id, farm_name, farm_address, aadhar_number, bank_account_number, bank_ifsc) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, farm_name, farm_address, aadhar_number, bank_account_number, bank_ifsc]
        );
        return result.insertId;
    }

    static async findByUserId(user_id) {
        const [rows] = await db.execute('SELECT * FROM farmers WHERE user_id = ?', [user_id]);
        return rows[0];
    }

    static async updateWallet(farmer_id, amount) {
        await db.execute(
            'UPDATE farmers SET wallet_balance = wallet_balance + ? WHERE id = ?',
            [amount, farmer_id]
        );
    }

    static async getEarnings(farmer_id) {
        const [rows] = await db.execute('SELECT wallet_balance FROM farmers WHERE id = ?', [farmer_id]);
        return rows[0];
    }

    static async getProducts(farmer_id) {
        const [rows] = await db.execute(
            'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.farmer_id = ?',
            [farmer_id]
        );
        return rows;
    }

    static async getOrders(farmer_id) {
        const [rows] = await db.execute(
            'SELECT oi.*, o.order_status, o.created_at, o.user_id, u.name as customer_name FROM order_items oi JOIN orders o ON oi.order_id = o.id JOIN users u ON o.user_id = u.id WHERE oi.farmer_id = ? ORDER BY o.created_at DESC',
            [farmer_id]
        );
        return rows;
    }

    static async getAllFarmers() {
        const [rows] = await db.execute(
            'SELECT f.*, u.name, u.email, u.phone FROM farmers f JOIN users u ON f.user_id = u.id'
        );
        return rows;
    }
}

module.exports = Farmer;
