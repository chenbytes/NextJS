// fix-scores-table.js - Create or update the scores table to support game types and best scores
const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function fixScoresTable() {
  let connection;
  
  try {
    console.log('Connecting to MySQL...');
    
    connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
    });
    
    console.log(`Connected to database '${process.env.DATABASE_NAME}'`);
    
    // Check if scores table exists
    const [tableExists] = await connection.query(
      `SELECT COUNT(*) as count 
       FROM information_schema.tables 
       WHERE table_schema = ? AND table_name = 'scores'`,
      [process.env.DATABASE_NAME]
    );
    
    if (tableExists[0].count === 0) {
      // Create scores table if it doesn't exist
      const createScoresTable = `
        CREATE TABLE scores (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          player_name VARCHAR(255) NOT NULL,
          game VARCHAR(50) NOT NULL,
          score INT NOT NULL,
          difficulty VARCHAR(20) DEFAULT 'normal',
          time_completed INT DEFAULT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_user_game (user_id, game),
          INDEX idx_player_game (player_name, game),
          INDEX idx_score (score),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `;
      
      await connection.execute(createScoresTable);
      console.log('✅ Created scores table with game support');
    } else {
      // Check if required columns exist and add them if they don't
      const [columns] = await connection.query('DESCRIBE scores');
      const columnNames = columns.map(col => col.Field);
      
      console.log('Existing columns:', columnNames);
      
      if (!columnNames.includes('player_name')) {
        await connection.execute('ALTER TABLE scores ADD COLUMN player_name VARCHAR(255) NOT NULL DEFAULT "unknown"');
        console.log('✅ Added player_name column to scores table');
      }
      
      if (!columnNames.includes('game')) {
        await connection.execute('ALTER TABLE scores ADD COLUMN game VARCHAR(50) NOT NULL DEFAULT "unknown"');
        console.log('✅ Added game column to scores table');
      }
      
      if (!columnNames.includes('difficulty')) {
        await connection.execute('ALTER TABLE scores ADD COLUMN difficulty VARCHAR(20) DEFAULT "normal"');
        console.log('✅ Added difficulty column to scores table');
      }
      
      if (!columnNames.includes('time_completed')) {
        await connection.execute('ALTER TABLE scores ADD COLUMN time_completed INT DEFAULT NULL');
        console.log('✅ Added time_completed column to scores table');
      }
      
      if (!columnNames.includes('updated_at')) {
        await connection.execute('ALTER TABLE scores ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
        console.log('✅ Added updated_at column to scores table');
      }
      
      // Add indexes if they don't exist
      try {
        await connection.execute('CREATE INDEX idx_user_game ON scores(user_id, game)');
        console.log('✅ Added user_game index');
      } catch (e) {
        if (!e.message.includes('Duplicate key name')) {
          console.log('⚠️ User_game index may already exist:', e.message);
        }
      }
      
      try {
        await connection.execute('CREATE INDEX idx_player_game ON scores(player_name, game)');
        console.log('✅ Added player_game index');
      } catch (e) {
        if (!e.message.includes('Duplicate key name')) {
          console.log('⚠️ Player_game index may already exist:', e.message);
        }
      }
      
      try {
        await connection.execute('CREATE INDEX idx_score ON scores(score)');
        console.log('✅ Added score index');
      } catch (e) {
        if (!e.message.includes('Duplicate key name')) {
          console.log('⚠️ Score index may already exist:', e.message);
        }
      }
    }
    
    // Show current table structure
    const [finalStructure] = await connection.execute('DESCRIBE scores');
    console.log('\n📋 Final scores table structure:');
    console.table(finalStructure);
    
    // Show sample data
    const [sampleData] = await connection.execute('SELECT * FROM scores LIMIT 5');
    if (sampleData.length > 0) {
      console.log('\n📊 Sample scores data:');
      console.table(sampleData);
    } else {
      console.log('\n📊 No scores data found');
    }
    
    console.log('\n✅ Scores table setup complete!');
    
  } catch (error) {
    console.error('❌ Error setting up scores table:', error);
    console.error('Error details:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔒 Connection closed');
    }
  }
}

fixScoresTable();