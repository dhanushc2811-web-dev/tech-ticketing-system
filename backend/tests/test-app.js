// Test app configuration
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://postgres:Dhanush@28@localhost:5432/tech_ticketing_test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_123456789';

// Clear require cache to ensure modules load with test environment
Object.keys(require.cache).forEach(key => {
    if (key.includes('database') || key.includes('connection')) {
        delete require.cache[key];
    }
});

const app = require('../src/app');

module.exports = app;
