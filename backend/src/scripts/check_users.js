const { query } = require('../config/db');

async function checkUsers() {
  try {
    const users = await query('SELECT id, username, email FROM users');
    console.log('--- USER DATA AUDIT ---');
    users.forEach(u => {
      console.log(`ID: ${u.id}`);
      console.log(`Username: "${u.username}" (Length: ${u.username.length})`);
      console.log(`Email:    "${u.email}" (Length: ${u.email.length})`);
      console.log('------------------------');
    });
    process.exit(0);
  } catch (err) {
    console.error('Error checking users:', err);
    process.exit(1);
  }
}

checkUsers();
