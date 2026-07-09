const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    reset_token VARCHAR(255) NULL,
    reset_token_expiry TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS fee_receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    receipt_no VARCHAR(50) NOT NULL UNIQUE,
    student_name VARCHAR(150) NOT NULL,
    parent_name VARCHAR(150),
    class VARCHAR(50) NOT NULL,
    academic_year VARCHAR(50) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    amount_in_words TEXT,
    payment_mode ENUM('Cash', 'UPI', 'Bank', 'Card', 'Cheque') NOT NULL,
    date DATE NOT NULL,
    school_maintenance_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    term_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    tuition_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    computer_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    library_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    lab_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    smart_class_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    sports_games_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    others_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    remarks TEXT,
    pdf_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS salary_receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    receipt_no VARCHAR(50) NOT NULL UNIQUE,
    employee_name VARCHAR(150) NOT NULL,
    employee_id VARCHAR(100) NOT NULL,
    basic_salary DECIMAL(12,2) NOT NULL,
    allowances DECIMAL(12,2) NOT NULL,
    deductions DECIMAL(12,2) NOT NULL,
    net_salary DECIMAL(12,2) NOT NULL,
    month VARCHAR(20) NOT NULL,
    pdf_path VARCHAR(500) NOT NULL,
    pdf_content LONGBLOB,
    amount_in_words TEXT,
    batch_id VARCHAR(80) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX idx_fee_student_name ON fee_receipts (student_name)`,
  `CREATE INDEX idx_fee_date ON fee_receipts (date)`,
  `CREATE INDEX idx_salary_employee_name ON salary_receipts (employee_name)`,
  `CREATE INDEX idx_salary_employee_id ON salary_receipts (employee_id)`,
  `CREATE INDEX idx_salary_month ON salary_receipts (month)`,
  `CREATE INDEX idx_salary_batch_id ON salary_receipts (batch_id)`,
  `CREATE TABLE IF NOT EXISTS settings (
    \`key\` VARCHAR(255) PRIMARY KEY,
    \`value\` TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`
];

module.exports = { schemaStatements };