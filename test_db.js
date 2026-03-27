require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConfig() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
        });
        console.log('Connected to MySQL server');

        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        console.log(`Database ${process.env.DB_NAME} ensured`);

        await connection.query(`USE ${process.env.DB_NAME}`);

        // Check if tables exist
        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));

        await connection.end();
    } catch (err) {
        console.error('Connection error:', err.message);
    }
}

testConfig();
