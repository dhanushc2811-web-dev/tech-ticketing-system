// Set test environment and database URL with correct password
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://postgres:Dhanush@28@localhost:5432/tech_ticketing_test';

const db = require('../src/database/connection');
const bcrypt = require('bcryptjs');

const initTestDatabase = async () => {
    try {
        console.log('Initializing test database...');

        // Create tables if they don't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) DEFAULT 'employee' CHECK (role IN ('employee', 'admin', 'resolver')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS tickets (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
                status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
                created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
                deadline TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Clear existing data
        await db.query('TRUNCATE TABLE tickets RESTART IDENTITY CASCADE');
        await db.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');

        // Create test users
        const hashedPassword = await bcrypt.hash('password123', 10);

        await db.query(`
            INSERT INTO users (username, email, password, role) VALUES 
            ('admin', 'admin@test.com', $1, 'admin'),
            ('employee1', 'employee1@test.com', $1, 'employee'),
            ('resolver1', 'resolver1@test.com', $1, 'resolver')
        `, [hashedPassword]);

        console.log('Test database initialized successfully!');
        console.log('Test users created:');
        console.log('- admin / password123 (admin)');
        console.log('- employee1 / password123 (employee)');
        console.log('- resolver1 / password123 (resolver)');

    } catch (error) {
        console.error('Error initializing test database:', error);
        throw error;
    }
};

module.exports = initTestDatabase;

// Run if called directly
if (require.main === module) {
    initTestDatabase()
        .then(() => {
            console.log('Test database setup complete');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Failed to setup test database:', error);
            process.exit(1);
        });
}
