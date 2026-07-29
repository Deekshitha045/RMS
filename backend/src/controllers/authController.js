const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { config } = require('../config/env');
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('../services/mailService');
const { 
  findUserByUsername, 
  findUserByEmail, 
  findUserByResetToken, 
  updatePassword, 
  setResetToken,
  getAllUsers,
  createUser
} = require('../models/userModel');

async function login(req, res) {
  try {
    console.log('--- LOGIN ATTEMPT START ---');
    const username = req.body.username?.trim().toLowerCase();
    const password = req.body.password;
    console.log('Login attempt received for:', { username });

    if (!username || !password) {
      console.warn('Login failed: Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await findUserByEmail(username);
    if (!user) {
      console.warn(`Login failed: No user found with email "${username}"`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      console.warn(`Login failed: Incorrect password for user "${username}"`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log(`Login successful for user: "${username}"`);

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role || 'Admin' },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    return res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role || 'Admin' }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error during login' });
  }
}

async function forgotPassword(req, res) {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  // Strict enforcement: Only the primary admin email is allowed to trigger a reset
  if (email !== config.admin.email) {
    return res.status(403).json({ 
      message: 'Access Denied: This email address is not authorized for password recovery.' 
    });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ message: 'Admin account with this email not found in database.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiry = new Date(Date.now() + 3600000); // 1 hour from now

  await setResetToken(user.id, token, expiry);

  try {
    await sendPasswordResetEmail(email, token);
    return res.json({ message: 'Password reset link sent to your email.' });
  } catch (error) {
    console.error('CRITICAL: Password reset email failed to send:', error); // Log full error
    return res.status(500).json({ 
      message: `Email service error: ${error.message}. This is usually due to incorrect SMTP settings or missing Gmail App Password.` 
    });
  }
}

async function resetPassword(req, res) {
  const password = req.body.password?.trim();
  const token = req.body.token;

  if (!token || !password) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character' });
  }

  const user = await findUserByResetToken(token);
  if (!user) {
    return res.status(400).json({ message: 'Invalid or expired reset token' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await updatePassword(user.id, hashedPassword);

  return res.json({ message: 'Password has been reset successfully. You can now login.' });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required' });
  }

  const user = await findUserByUsername(req.user.username);
  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) {
    return res.status(401).json({ message: 'Incorrect current password' });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({ message: 'New password must be at least 8 characters and include uppercase, lowercase, number, and special character' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await updatePassword(userId, hashedPassword);

  return res.json({ message: 'Password updated successfully' });
}

async function seedDemo(_req, res) {
  try {
    const { seedDemoData } = require('../scripts/seedDemoData');
    await seedDemoData();
    return res.json({ message: 'Demo data seeded successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to seed demo data', error: error.message });
  }
}

async function adminResetUserPassword(req, res) {
  try {
    const { id } = req.params;
    const defaultPass = 'Password@123';
    const hashedPassword = await bcrypt.hash(defaultPass, 12);
    await updatePassword(id, hashedPassword);

    await logAudit({
      user_id: req.user?.id || 1,
      username: req.user?.username || 'Admin',
      action: 'ADMIN_RESET_USER_PASSWORD',
      details: `Reset password for user ID ${id} to temporary password`,
      ip_address: req.ip
    });

    return res.json({
      message: `Password reset successfully for user. Temporary password: ${defaultPass}`
    });
  } catch (error) {
    console.error('Failed to reset user password:', error);
    return res.status(500).json({ message: 'Failed to reset user password' });
  }
}

async function listUsers(req, res) {
  try {
    const users = await getAllUsers();
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to list users', error: error.message });
  }
}

async function createUserController(req, res) {
  try {
    const { username, email, password, role, status, full_name, phone } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email or username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await createUser({
      username,
      email,
      password: hashedPassword,
      role: role || 'Admin',
      status: status || 'Active',
      full_name: full_name || username,
      phone: phone || ''
    });

    return res.json({ message: 'User created successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
}

module.exports = { 
  login,
  forgotPassword,
  resetPassword,
  changePassword,
  adminResetUserPassword,
  seedDemo,
  listUsers,
  createUserController
};