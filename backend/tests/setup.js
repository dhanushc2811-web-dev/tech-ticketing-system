// Test setup file - Set environment BEFORE any other imports
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.DATABASE_URL = 'postgresql://postgres:Dhanush@28@localhost:5432/tech_ticketing_test';
process.env.PORT = '3001';

// Set test timeout
jest.setTimeout(30000);

// Clear module cache and use dedicated test connection
delete require.cache[require.resolve('../src/database/connection')];
const db = require('./test-db-connection');

beforeAll(async () => {
    // Ensure test database is ready
    try {
        await db.query('SELECT 1');
        console.log('Test database connection verified');
    } catch (error) {
        console.error('Test database connection failed:', error);
        throw error;
    }
});

afterAll(async () => {
    // Clean up database connections
    if (db && db.end) {
        await db.end();
    }
});
