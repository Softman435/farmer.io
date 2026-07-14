const db = require('../config/database');

class User {
    static async create(userData) {
        const { name, email, password, phone, role, address, city, state, pincode } = userData;
        const [result] = await db.execute(
            'INSERT INTO users (name, email, password, phone, role, address, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, email, password, phone, role || 'customer', address, city, state, pincode]
        );
        return result.insertId;
    }

    static async findByEmail(email) {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    }

    static async updateProfile(id, userData) {
        const { name, phone, address, city, state, pincode } = userData;
        await db.execute(
            'UPDATE users SET name = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ? WHERE id = ?',
            [name, phone, address, city, state, pincode, id]
        );
    }

    static async getAllUsers() {
        const [rows] = await db.execute('SELECT id, name, email, phone, role, status, created_at FROM users');
        return rows;
    }
}

module.exports = User;
