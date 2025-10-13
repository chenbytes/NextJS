const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function fixDatabase() {
  let connection;
  
  try {
    console.log('Connecting to database...');
    
    connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
    });
    
    console.log('✅ Connected to database');
    
    // Check current table structure
    console.log('\n📋 Checking current table structure...');
    const [tableInfo] = await connection.query('DESCRIBE users');
    console.log(tableInfo);
    
    // Check current data
    console.log('\n📋 Checking current data...');
    const [currentData] = await connection.query('SELECT * FROM users');
    console.log('Current data:', currentData);
    
    // Drop and recreate the table with correct structure
    console.log('\n🔧 Recreating table with correct structure...');
    
    await connection.query('DROP TABLE IF EXISTS users');
    console.log('✅ Old table dropped');
    
    await connection.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ New table created with AUTO_INCREMENT');
    
    // Test insert
    console.log('\n🧪 Testing insert...');
    const [result] = await connection.query(
      'INSERT INTO users (username) VALUES (?)',
      ['test_user']
    );
    console.log('✅ Test insert successful, ID:', result.insertId);
    
    // Clean up test data
    await connection.query('DELETE FROM users WHERE username = ?', ['test_user']);
    console.log('✅ Test data cleaned up');
    
    console.log('\n🎉 Database fixed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing database:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Connection closed');
    }
  }
}

fixDatabase();