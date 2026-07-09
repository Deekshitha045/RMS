const bcrypt = require('bcryptjs');
const { query } = require('./db');
const { schemaStatements } = require('./schema');
const { config } = require('./env');

async function upsertDefaultAdmin() {
  const hashedPassword = await bcrypt.hash(config.admin.password, 12);
  const normalizedEmail = config.admin.email.trim().toLowerCase();
  
  // Using INSERT IGNORE for MySQL/TiDB to handle existing user
  await query(
    `INSERT IGNORE INTO users (username, email, password)
     VALUES (?, ?, ?)`,
    [config.admin.username, normalizedEmail, hashedPassword]
  );
}

async function initializeDatabase() {
  for (const statement of schemaStatements) {
    try {
      await query(statement);
    } catch (err) {
      // Ignore "Index already exists" or "Table already exists" errors if they happen
      if (!err.message.includes('already exists') && !err.message.includes('Duplicate key name')) {
        console.warn(`Statement failed: ${statement.substring(0, 50)}... Error: ${err.message}`);
      }
    }
  }

  await upsertDefaultAdmin();
  console.log('TiDB MySQL Connected and Initialized');
}

module.exports = { initializeDatabase, upsertDefaultAdmin };