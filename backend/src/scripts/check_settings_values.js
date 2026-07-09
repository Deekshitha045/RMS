const { query } = require('../config/db');

async function checkSettings() {
  try {
    const rows = await query('SELECT key_name, value FROM settings WHERE key_name IN (?, ?)', ['fee_seal', 'salary_seal']);
    console.log('--- SETTINGS VALUES ---');
    rows.forEach(r => {
      console.log(`Key: ${r.key_name}`);
      console.log(`Value starts with: ${r.value?.substring(0, 50)}...`);
    });
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

checkSettings();
