const { query } = require('../config/db');

async function checkSchema() {
  try {
    const rows = await query('DESCRIBE settings');
    console.log('--- SETTINGS SCHEMA ---');
    rows.forEach(r => console.log(`${r.Field}: ${r.Type}`));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

checkSchema();
