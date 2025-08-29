// Create test database
const { Pool } = require('pg');

const createTestDatabase = async () => {
    // Connect to postgres database to create the test database
    const pool = new Pool({
        connectionString: 'postgresql://postgres:Dhanush@28@localhost:5432/postgres'
    });

    try {
        console.log('Creating test database...');

        // Drop the test database if it exists
        await pool.query('DROP DATABASE IF EXISTS tech_ticketing_test');
        console.log('Dropped existing test database (if any)');

        // Create the test database
        await pool.query('CREATE DATABASE tech_ticketing_test');
        console.log('Created test database: tech_ticketing_test');

    } catch (error) {
        console.error('Error creating test database:', error);
        throw error;
    } finally {
        await pool.end();
    }
};

// Run if called directly
if (require.main === module) {
    createTestDatabase()
        .then(() => {
            console.log('Test database creation complete');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Failed to create test database:', error);
            process.exit(1);
        });
}

module.exports = createTestDatabase;
