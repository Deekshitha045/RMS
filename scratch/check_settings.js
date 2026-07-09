const { query } = require('./backend/src/config/db');

async function checkSettings() {
  try {
    const rows = await query('SELECT `key`, `value` FROM settings');
    console.log('--- SETTINGS AUDIT ---');
    rows.forEach(r => {
      console.log(`Key: "${r.key}"`);
      console.log(`Value type: ${typeof r.value}`);
      console.log(`Value length: ${r.value?.length}`);
      if (r.value?.startsWith('data:image')) {
        console.log(`Value start: ${r.value.substring(0, 30)}...`);
      } else {
        console.log(`Value: "${r.value}"`);
      }
      console.log('------------------------');
    });
    process.exit(0);
  } catch (err) {
    console.error('Error checking settings:', err);
    process.exit(1);
  }
}

checkSettings();
