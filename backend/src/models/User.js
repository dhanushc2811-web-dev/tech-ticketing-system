const db = require('../database/connection');

class User {
    static async findById(id) {
        const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async findByUsername(username) {
        const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        return result.rows[0];
    }

    static async findByEmail(email) {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0];
    }

    static async create(userData) {
        const { username, email, password, role = 'employee' } = userData;
        const result = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
            [username, email, password, role]
        );
        return result.rows[0];
    }

    static async getResolvers() {
        const result = await db.query("SELECT id, username, email FROM users WHERE role = 'resolver' OR role = 'admin' ORDER BY username");
        return result.rows;
    }

    static async getAll() {
        const result = await db.query('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC');
        return result.rows;
    }
}

module.exports = User;
