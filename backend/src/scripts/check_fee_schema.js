const { query } = require('../config/db');

async function checkSchema() {
  try {
    const rows = await query('DESCRIBE fee_receipts');
    console.log('--- FEE RECEIPTS SCHEMA ---');
    rows.forEach(r => console.log(`${r.Field}: ${r.Type} | Null: ${r.Null} | Key: ${r.Key} | Default: ${r.Default} | Extra: ${r.Extra}`));
    process.exit(0);
  } catch (err) {
    console.error('Error checking schema:', err);
    process.exit(1);
  }
}

checkSchema();
