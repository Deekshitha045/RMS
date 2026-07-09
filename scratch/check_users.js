const { query } = require('./backend/src/config/db');

async function checkUsers() {
  try {
    const users = await query('SELECT id, username, email FROM users');
    console.log('Current Users:');
    users.forEach(u => {
      console.log(`- ID: ${u.id}, Username: "${u.username}", Email: "${u.email}"`);
    });
    process.exit(0);
  } catch (err) {
    console.error('Error checking users:', err);
    process.exit(1);
  }
}

checkUsers();
