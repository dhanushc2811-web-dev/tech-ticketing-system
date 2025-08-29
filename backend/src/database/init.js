const db = require('./connection');
const bcrypt = require('bcryptjs');

const initDatabase = async () => {
    try {
        console.log('Initializing database...');

        // Create users table
        await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) CHECK (role IN ('employee', 'admin', 'resolver')) DEFAULT 'employee',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create tickets table
        await db.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
        status VARCHAR(20) CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open',
        created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
        assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
        deadline TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Create indexes for better performance
        await db.query(`
      CREATE INDEX IF NOT EXISTS idx_tickets_created_by ON tickets(created_by);
      CREATE INDEX IF NOT EXISTS idx_tickets_assigned_to ON tickets(assigned_to);
      CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    `);

        console.log('Database tables created successfully');

        // Seed users
        await seedUsers();

        console.log('Database initialization completed');
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
};

const seedUsers = async () => {
    try {
        // Check if users already exist
        const userCount = await db.query('SELECT COUNT(*) FROM users');
        if (parseInt(userCount.rows[0].count) > 0) {
            console.log('Users already exist, skipping seeding');
            return;
        }

        console.log('Seeding users...');

        const hashedPassword = await bcrypt.hash('password123', 10);

        // Create admin user
        await db.query(`
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4)
    `, ['admin', 'admin@techtickets.com', hashedPassword, 'admin']);

        // Create employee users
        await db.query(`
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4)
    `, ['employee1', 'employee1@company.com', hashedPassword, 'employee']);

        await db.query(`
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4)
    `, ['employee2', 'employee2@company.com', hashedPassword, 'employee']);

        // Create resolver users
        await db.query(`
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4)
    `, ['resolver1', 'resolver1@company.com', hashedPassword, 'resolver']);

        await db.query(`
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4)
    `, ['resolver2', 'resolver2@company.com', hashedPassword, 'resolver']);

        console.log('Users seeded successfully');
        console.log('Default credentials:');
        console.log('Admin: admin / password123');
        console.log('Employee: employee1 / password123');
        console.log('Employee: employee2 / password123');
        console.log('Resolver: resolver1 / password123');
        console.log('Resolver: resolver2 / password123');

    } catch (error) {
        console.error('Error seeding users:', error);
    }
};

// Run initialization if this file is executed directly
if (require.main === module) {
    initDatabase().then(() => {
        process.exit(0);
    });
}

module.exports = { initDatabase, seedUsers };
