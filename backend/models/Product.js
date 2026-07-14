const db = require('../config/database');

class Product {
    static async create(productData) {
        const { farmer_id, category_id, name, description, price, quantity, unit, image_url } = productData;
        const [result] = await db.execute(
            'INSERT INTO products (farmer_id, category_id, name, description, price, quantity, unit, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [farmer_id, category_id, name, description, price, quantity, unit, image_url]
        );
        return result.insertId;
    }

    static async getAll(filters = {}) {
        let query = `
            SELECT p.*, c.name as category_name, u.name as farmer_name, f.rating as farmer_rating 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            LEFT JOIN farmers f ON p.farmer_id = f.id
            LEFT JOIN users u ON f.user_id = u.id 
            WHERE p.is_approved = true AND p.is_available = true
        `;
        const params = [];

        if (filters.category_id) {
            query += ' AND p.category_id = ?';
            params.push(filters.category_id);
        }

        if (filters.search) {
            query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        if (filters.min_price) {
            query += ' AND p.price >= ?';
            params.push(filters.min_price);
        }

        if (filters.max_price) {
            query += ' AND p.price <= ?';
            params.push(filters.max_price);
        }

        query += ' ORDER BY p.created_at DESC';

        const [rows] = await db.execute(query, params);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.execute(
            'SELECT p.*, c.name as category_name, u.name as farmer_name, f.rating as farmer_rating FROM products p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN farmers f ON p.farmer_id = f.id LEFT JOIN users u ON f.user_id = u.id WHERE p.id = ?',
            [id]
        );
        return rows[0];
    }

    static async update(id, productData) {
        const { name, description, price, quantity, unit, image_url, is_available } = productData;
        await db.execute(
            'UPDATE products SET name = ?, description = ?, price = ?, quantity = ?, unit = ?, image_url = ?, is_available = ? WHERE id = ?',
            [name, description, price, quantity, unit, image_url, is_available, id]
        );
    }

    static async delete(id) {
        await db.execute('DELETE FROM products WHERE id = ?', [id]);
    }

    static async getCategories() {
        const [rows] = await db.execute('SELECT * FROM categories');
        return rows;
    }

    static async approveProduct(id) {
        await db.execute('UPDATE products SET is_approved = true WHERE id = ?', [id]);
    }

    static async getPendingProducts() {
        const [rows] = await db.execute(
            'SELECT p.*, c.name as category_name, u.name as farmer_name FROM products p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN farmers f ON p.farmer_id = f.id LEFT JOIN users u ON f.user_id = u.id WHERE p.is_approved = false'
        );
        return rows;
    }

    static async getProducts(farmer_id) {
        const [rows] = await db.execute(
            'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.farmer_id = ?',
            [farmer_id]
        );
        return rows;
    }
}

module.exports = Product;
