const { query } = require('../config/db');

async function checkSchema() {
  try {
    const rows = await query('DESCRIBE salary_receipts');
    console.log('--- SALARY RECEIPTS SCHEMA ---');
    rows.forEach(r => console.log(`${r.Field}: ${r.Type}`));
    process.exit(0);
  } catch (err) {
    console.error('Error checking schema:', err);
    process.exit(1);
  }
}

checkSchema();
