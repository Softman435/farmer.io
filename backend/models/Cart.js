const db = require('../config/database');

class Cart {
    static async addToCart(userId, productId, quantity = 1) {
        try {
            const [existing] = await db.execute(
                'SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?',
                [userId, productId]
            );
            
            if (existing.length > 0) {
                await db.execute(
                    'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
                    [quantity, existing[0].id]
                );
                return existing[0].id;
            } else {
                const [result] = await db.execute(
                    'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
                    [userId, productId, quantity]
                );
                return result.insertId;
            }
        } catch (error) {
            throw error;
        }
    }

    static async getCart(userId) {
        const [rows] = await db.execute(`
            SELECT c.*, p.name, p.price, p.unit, p.image_url, p.quantity as available_quantity, 
                   u.name as farmer_name
            FROM cart c
            JOIN products p ON c.product_id = p.id
            JOIN farmers f ON p.farmer_id = f.id
            JOIN users u ON f.user_id = u.id
            WHERE c.user_id = ?
        `, [userId]);
        return rows;
    }

    static async updateCartItem(userId, cartId, quantity) {
        if (quantity <= 0) {
            await db.execute('DELETE FROM cart WHERE id = ? AND user_id = ?', [cartId, userId]);
        } else {
            await db.execute(
                'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
                [quantity, cartId, userId]
            );
        }
    }

    static async removeFromCart(userId, cartId) {
        await db.execute('DELETE FROM cart WHERE id = ? AND user_id = ?', [cartId, userId]);
    }

    static async clearCart(userId) {
        await db.execute('DELETE FROM cart WHERE user_id = ?', [userId]);
    }
}

module.exports = Cart;
