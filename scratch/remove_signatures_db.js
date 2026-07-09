const { query } = require('./backend/src/config/db');

async function removeSignatures() {
  try {
    const res = await query("DELETE FROM settings WHERE key IN ('fee_signature', 'salary_signature')");
    console.log('Signature settings removed from database.', res.rowCount, 'rows deleted.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to remove signatures from DB:', err);
    process.exit(1);
  }
}

removeSignatures();
