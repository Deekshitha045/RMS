const { pool } = require('../config/db');
const { config } = require('../config/env');

async function testConnection() {
  console.log('Testing TiDB Connection...');
  console.log('Config Host:', config.db.host || '(empty)');
  console.log('Config User:', config.db.user || '(empty)');
  console.log('Config Port:', config.db.port);
  console.log('Config DB:', config.db.database);

  try {
    const connection = await pool.getConnection();
    console.log('✅ Successfully connected to TiDB!');
    
    const [rows] = await connection.query('SELECT 1 + 1 AS result');
    console.log('✅ Query test (1+1):', rows[0].result);
    
    const [tables] = await connection.query('SHOW TABLES');
    console.log('✅ Tables in database:', tables.length);
    
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();
