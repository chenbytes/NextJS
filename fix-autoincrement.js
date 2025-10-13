const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function fixAutoIncrement() {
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
    
    // Check current AUTO_INCREMENT value
    console.log('\n📋 Checking AUTO_INCREMENT status...');
    const [autoIncrementInfo] = await connection.query(`
      SELECT AUTO_INCREMENT 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'
    `, [process.env.DATABASE_NAME]);
    
    console.log('Current AUTO_INCREMENT:', autoIncrementInfo[0]?.AUTO_INCREMENT);
    
    // Get the highest ID currently in the table
    const [maxId] = await connection.query('SELECT MAX(id) as max_id FROM users');
    const nextId = (maxId[0].max_id || 0) + 1;
    
    console.log('Highest current ID:', maxId[0].max_id);
    console.log('Setting AUTO_INCREMENT to:', nextId);
    
    // Reset AUTO_INCREMENT to the correct value
    await connection.query(`ALTER TABLE users AUTO_INCREMENT = ?`, [nextId]);
    
    console.log('✅ AUTO_INCREMENT reset successfully');
    
    // Test insert
    console.log('\n🧪 Testing insert...');
    const [result] = await connection.query(
      'INSERT INTO users (username) VALUES (?)',
      ['test_user_' + Date.now()]
    );
    console.log('✅ Test insert successful, ID:', result.insertId);
    
    // Clean up test data
    await connection.query('DELETE FROM users WHERE id = ?', [result.insertId]);
    console.log('✅ Test data cleaned up');
    
    console.log('\n🎉 Database AUTO_INCREMENT fixed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing database:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Connection closed');
    }
  }
}

fixAutoIncrement();