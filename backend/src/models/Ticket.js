const db = require('../database/connection');

class Ticket {
    static async create(ticketData) {
        const { title, description, priority = 'medium', created_by, assigned_to = null, deadline = null } = ticketData;
        const result = await db.query(
            `INSERT INTO tickets (title, description, priority, created_by, assigned_to, deadline) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [title, description, priority, created_by, assigned_to, deadline]
        );
        return result.rows[0];
    }

    static async findById(id) {
        const result = await db.query(`
      SELECT 
        t.*,
        creator.username as creator_name,
        creator.email as creator_email,
        resolver.username as resolver_name,
        resolver.email as resolver_email
      FROM tickets t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users resolver ON t.assigned_to = resolver.id
      WHERE t.id = $1
    `, [id]);
        return result.rows[0];
    }

    static async getByUserId(userId) {
        const result = await db.query(`
      SELECT 
        t.*,
        creator.username as creator_name,
        resolver.username as resolver_name
      FROM tickets t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users resolver ON t.assigned_to = resolver.id
      WHERE t.created_by = $1
      ORDER BY t.created_at DESC
    `, [userId]);
        return result.rows;
    }

    static async getAssignedToUser(userId) {
        const result = await db.query(`
      SELECT 
        t.*,
        creator.username as creator_name,
        creator.email as creator_email,
        resolver.username as resolver_name,
        resolver.email as resolver_email
      FROM tickets t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users resolver ON t.assigned_to = resolver.id
      WHERE t.assigned_to = $1
      ORDER BY 
        CASE t.priority 
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END,
        t.created_at DESC
    `, [userId]);
        return result.rows;
    }

    static async getAll() {
        const result = await db.query(`
      SELECT 
        t.*,
        creator.username as creator_name,
        creator.email as creator_email,
        resolver.username as resolver_name,
        resolver.email as resolver_email
      FROM tickets t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users resolver ON t.assigned_to = resolver.id
      ORDER BY 
        CASE t.priority 
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END,
        t.created_at DESC
    `);
        return result.rows;
    }

    static async update(id, updates) {
        const fields = [];
        const values = [];
        let paramCount = 1;

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                fields.push(`${key} = $${paramCount}`);
                values.push(value);
                paramCount++;
            }
        }

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        fields.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        const query = `
      UPDATE tickets 
      SET ${fields.join(', ')} 
      WHERE id = $${paramCount} 
      RETURNING *
    `;

        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const result = await db.query('DELETE FROM tickets WHERE id = $1 RETURNING *', [id]);
        return result.rows[0];
    }

    static async getStats() {
        const result = await db.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'open' THEN 1 END) as open,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN priority = 'urgent' THEN 1 END) as urgent,
        COUNT(CASE WHEN priority = 'high' THEN 1 END) as high
      FROM tickets
    `);
        return result.rows[0];
    }
}

module.exports = Ticket;
