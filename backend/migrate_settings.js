const { query } = require('./src/config/db');
require('dotenv').config();

async function migrate() {
  try {
    console.log('Migrating settings table...');
    await query('ALTER TABLE settings MODIFY COLUMN `value` LONGTEXT;');
    console.log('Success: Settings table value column updated to LONGTEXT.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
