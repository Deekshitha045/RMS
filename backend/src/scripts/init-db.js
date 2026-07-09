const { initializeDatabase } = require('../config/bootstrap');

async function run() {
  console.log('Starting TiDB Database Initialization...');
  try {
    await initializeDatabase();
    console.log('✅ Database initialized successfully with all tables and default admin.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Initialization failed:');
    console.error(error.message);
    process.exit(1);
  }
}

run();
