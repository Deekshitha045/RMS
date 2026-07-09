-- TiDB MySQL Compatible Schema
CREATE DATABASE IF NOT EXISTS school_receipt_system;
USE school_receipt_system;

-- Drop tables (safe order)
DROP TABLE IF EXISTS fee_receipts;
DROP TABLE IF EXISTS salary_receipts;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS settings;

-- ##################################################

-- Users Table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255),
  reset_token_expiry TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ##################################################

-- Fee Receipts Table
CREATE TABLE fee_receipts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  receipt_no VARCHAR(50) NOT NULL UNIQUE,
  student_name VARCHAR(150) NOT NULL,
  parent_name VARCHAR(150),
  class VARCHAR(50) NOT NULL,
  academic_year VARCHAR(50) NOT NULL,
  amount DECIMAL(12,2) NOT NULL DEFAULT 0,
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- MySQL/TiDB check constraint
  CONSTRAINT total_amount_consistency CHECK (
    amount = (
      school_maintenance_fee + term_fee + tuition_fee + computer_fee +
      library_fee + lab_fee + smart_class_fee + sports_games_fee + others_fee
    )
  )
);

-- ##################################################

-- Salary Receipts Table
CREATE TABLE salary_receipts (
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
  batch_id VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ##################################################

-- Settings Table
CREATE TABLE settings (
  `key` VARCHAR(255) PRIMARY KEY,
  `value` TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ##################################################

-- Indexes
CREATE INDEX idx_fee_student_name ON fee_receipts(student_name);
CREATE INDEX idx_fee_date ON fee_receipts(date);

CREATE INDEX idx_salary_employee_name ON salary_receipts(employee_name);
CREATE INDEX idx_salary_employee_id ON salary_receipts(employee_id);
CREATE INDEX idx_salary_month ON salary_receipts(month);
CREATE INDEX idx_salary_batch_id ON salary_receipts(batch_id);
