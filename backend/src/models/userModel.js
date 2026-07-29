const { query } = require('../config/db');

async function findUserByUsername(username) {
  const rows = await query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

async function findUserByEmail(email) {
  // Use LOWER() for both column and value to ensure case-insensitive matching
  const rows = await query('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?) LIMIT 1', [email.trim(), email.trim()]);
  return rows[0] || null;
}

async function findUserByResetToken(token) {
  const rows = await query(
    'SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > NOW() LIMIT 1',
    [token]
  );
  return rows[0] || null;
}

async function updatePassword(userId, hashedPassword) {
  await query('UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?', [
    hashedPassword,
    userId
  ]);
}

async function setResetToken(userId, token, expiry) {
  await query('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?', [
    token,
    expiry,
    userId
  ]);
}

async function getAllUsers() {
  return await query('SELECT id, username, email, role, status, full_name, phone, created_at FROM users ORDER BY id DESC');
}

async function createUser({ username, email, password, role, status, full_name, phone }) {
  return await query(
    `INSERT INTO users (username, email, password, role, status, full_name, phone)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [username, email, password, role || 'Admin', status || 'Active', full_name || username, phone || '']
  );
}

module.exports = {
  findUserByUsername,
  findUserByEmail,
  findUserByResetToken,
  updatePassword,
  setResetToken,
  getAllUsers,
  createUser
};