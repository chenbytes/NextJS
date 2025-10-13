// init-database.js - Run this to set up the database
const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function initDatabase() {
  let connection;
  
  try {
    console.log('Connecting to MySQL...');
    console.log('Host:', process.env.DATABASE_HOST);
    console.log('User:', process.env.DATABASE_USER);
    console.log('Database:', process.env.DATABASE_NAME);
    
    // First connect without specifying database
    connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
    });
    
    console.log('Connected to MySQL server');
    
    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DATABASE_NAME}\``);
    console.log(`Database '${process.env.DATABASE_NAME}' created or already exists`);
    
    // Close connection and reconnect to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
    });
    
    console.log(`Connected to database '${process.env.DATABASE_NAME}'`);
    
    // Create users table if it doesn't exist
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await connection.execute(createTableQuery);
    console.log('Users table created or already exists');
    
    // Check if new columns exist and add them if they don't
    const [tableInfo] = await connection.execute('DESCRIBE users');
    const columnNames = tableInfo.map(col => col.Field);
    
    if (!columnNames.includes('updated_at')) {
      await connection.execute('ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
      console.log('Added updated_at column to users table');
    }
    
    if (!columnNames.includes('last_active')) {
      await connection.execute('ALTER TABLE users ADD COLUMN last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
      console.log('Added last_active column to users table');
    }
    
    // Check if table exists and show structure
    const [rows] = await connection.execute('DESCRIBE users');
    console.log('Table structure:');
    console.table(rows);
    
    // Show existing users
    const [users] = await connection.execute('SELECT * FROM users');
    console.log(`Found ${users.length} existing users:`);
    if (users.length > 0) {
      console.table(users);
    }
    
    console.log('Database initialization complete!');
    
  } catch (error) {
    console.error('Database initialization failed:', error);
    console.error('Error details:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('Connection closed');
    }
  }
}

initDatabase();