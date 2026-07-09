const { query } = require('../src/config/db');

async function updateAdmin() {
  try {
    const oldEmail = 'admin1@gmail.com';
    const newEmail = 'devcreationsblr@gmail.com';

    console.log(`Updating admin email from ${oldEmail} to ${newEmail}...`);

    const result = await query(
      'UPDATE users SET email = ?, username = ? WHERE email = ? OR username = ?',
      [newEmail, newEmail, oldEmail, oldEmail]
    );

    console.log('Update result:', result);
    console.log('Admin email successfully updated in TiDB!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to update admin email:', error);
    process.exit(1);
  }
}

updateAdmin();
