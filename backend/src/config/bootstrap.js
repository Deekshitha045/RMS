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

  // Ensure missing columns exist in existing database tables
  const alterStatements = [
    'ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT "Admin"',
    'ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT "Active"',
    'ALTER TABLE users ADD COLUMN full_name VARCHAR(100)',
    'ALTER TABLE users ADD COLUMN phone VARCHAR(30)',
    'ALTER TABLE fee_receipts ADD COLUMN student_id VARCHAR(50)',
    'ALTER TABLE fee_receipts ADD COLUMN admission_no VARCHAR(50)',
    'ALTER TABLE fee_receipts ADD COLUMN section VARCHAR(50)',
    'ALTER TABLE fee_receipts ADD COLUMN discount_amount DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE fee_receipts ADD COLUMN fine_amount DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE fee_receipts ADD COLUMN remaining_balance DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE fee_receipts ADD COLUMN status VARCHAR(30) DEFAULT "Paid"',
    'ALTER TABLE fee_receipts ADD COLUMN transaction_ref VARCHAR(100)',
    'ALTER TABLE fee_receipts ADD COLUMN collected_by VARCHAR(100)',
    'ALTER TABLE fee_receipts ADD COLUMN cancelled_by VARCHAR(100)',
    'ALTER TABLE fee_receipts ADD COLUMN cancellation_reason TEXT',
    'ALTER TABLE fee_receipts ADD COLUMN cancelled_at TIMESTAMP NULL',
    'ALTER TABLE fee_receipts ADD COLUMN installment_id INT',
    'ALTER TABLE fee_receipts ADD COLUMN pdf_content LONGBLOB',
    'ALTER TABLE salary_receipts ADD COLUMN department VARCHAR(100)',
    'ALTER TABLE salary_receipts ADD COLUMN designation VARCHAR(100)',
    'ALTER TABLE salary_receipts ADD COLUMN attendance_days INT DEFAULT 30',
    'ALTER TABLE salary_receipts ADD COLUMN present_days INT DEFAULT 30',
    'ALTER TABLE salary_receipts ADD COLUMN leave_days INT DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN paid_leave INT DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN unpaid_leave INT DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN gross_salary DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN overtime_amount DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN bonus_amount DECIMAL(12,2) DEFAULT 0',
    'ALTER TABLE salary_receipts ADD COLUMN payment_method VARCHAR(50) DEFAULT "Bank Transfer"',
    'ALTER TABLE salary_receipts ADD COLUMN transaction_ref VARCHAR(100)',
    'ALTER TABLE salary_receipts ADD COLUMN status VARCHAR(30) DEFAULT "Paid"',
    'ALTER TABLE salary_receipts ADD COLUMN remarks TEXT',
    'ALTER TABLE salary_receipts ADD COLUMN generated_by VARCHAR(100)',
    'ALTER TABLE salary_receipts ADD COLUMN cancelled_by VARCHAR(100)',
    'ALTER TABLE salary_receipts ADD COLUMN cancellation_reason TEXT',
    'ALTER TABLE salary_receipts ADD COLUMN cancelled_at TIMESTAMP NULL',
    'ALTER TABLE salary_receipts ADD COLUMN pdf_content LONGBLOB',
    'ALTER TABLE salary_receipts ADD COLUMN amount_in_words TEXT'
  ];

  for (const statement of alterStatements) {
    try {
      await query(statement);
    } catch (e) {
      // Column already exists or table alteration ignored
    }
  }

  await upsertDefaultAdmin();
  console.log('Database Connected and Initialized');
}

module.exports = { initializeDatabase, upsertDefaultAdmin };