const { Pool } = require('pg');

// Force test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://postgres:Dhanush@28@localhost:5432/tech_ticketing_test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_123456789';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    end: () => pool.end()
};
