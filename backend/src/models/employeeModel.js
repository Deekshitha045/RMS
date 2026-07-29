const { query } = require('../config/db');

async function getEmployees({ search = '', department = '', designation = '', employeeType = '', status = '', limit = 10, offset = 0 }) {
  let sql = 'SELECT * FROM employees WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (name LIKE ? OR employee_id LIKE ? OR phone LIKE ? OR email LIKE ? OR department LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }
  if (department) {
    sql += ' AND department = ?';
    params.push(department);
  }
  if (designation) {
    sql += ' AND designation = ?';
    params.push(designation);
  }
  if (employeeType) {
    sql += ' AND employee_type = ?';
    params.push(employeeType);
  }
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as count');
  const countResult = await query(countSql, params);
  const total = countResult[0]?.count || 0;

  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const rows = await query(sql, params);
  return { rows, total };
}

async function getEmployeeById(id) {
  const rows = await query('SELECT * FROM employees WHERE id = ? OR employee_id = ?', [id, id]);
  return rows[0] || null;
}

async function createEmployee(data) {
  const {
    employee_id,
    name,
    gender = 'Male',
    dob,
    phone,
    email,
    address,
    department = 'Teaching',
    designation = 'Teacher',
    employee_type = 'Teaching Staff',
    joining_date,
    basic_salary = 0,
    bank_name,
    account_no,
    ifsc_code,
    pan_no,
    status = 'Active',
    photo_url
  } = data;

  const existing = await query('SELECT id FROM employees WHERE employee_id = ?', [employee_id]);
  if (existing.length > 0) {
    throw new Error('Employee ID already exists.');
  }

  const res = await query(
    `INSERT INTO employees
     (employee_id, name, gender, dob, phone, email, address, department, designation, employee_type, joining_date, basic_salary, bank_name, account_no, ifsc_code, pan_no, status, photo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      employee_id,
      name,
      gender,
      dob || null,
      phone,
      email || null,
      address || null,
      department,
      designation,
      employee_type,
      joining_date || null,
      basic_salary,
      bank_name || null,
      account_no || null,
      ifsc_code || null,
      pan_no || null,
      status,
      photo_url || null
    ]
  );
  const insertId = res.insertId || res.lastID;

  // Also initialize default salary configuration
  await query(
    `INSERT OR IGNORE INTO salary_configurations (employee_id, basic_salary, hra, da, ta, medical_allowance, pf, tax)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [employee_id, basic_salary, basic_salary * 0.2, basic_salary * 0.1, 1000, 1000, basic_salary * 0.12, 0]
  ).catch(() => {});

  return insertId;
}

async function updateEmployee(id, data) {
  const {
    employee_id,
    name,
    gender,
    dob,
    phone,
    email,
    address,
    department,
    designation,
    employee_type,
    joining_date,
    basic_salary,
    bank_name,
    account_no,
    ifsc_code,
    pan_no,
    status,
    photo_url
  } = data;

  const existing = await query('SELECT id FROM employees WHERE employee_id = ? AND id != ?', [employee_id, id]);
  if (existing.length > 0) {
    throw new Error('Employee ID assigned to another employee.');
  }

  await query(
    `UPDATE employees
     SET employee_id=?, name=?, gender=?, dob=?, phone=?, email=?, address=?, department=?, designation=?, employee_type=?, joining_date=?, basic_salary=?, bank_name=?, account_no=?, ifsc_code=?, pan_no=?, status=?, photo_url=?
     WHERE id=?`,
    [
      employee_id,
      name,
      gender,
      dob || null,
      phone,
      email,
      address,
      department,
      designation,
      employee_type,
      joining_date || null,
      basic_salary,
      bank_name,
      account_no,
      ifsc_code,
      pan_no,
      status,
      photo_url || null,
      id
    ]
  );
}

async function deleteEmployee(id) {
  await query('DELETE FROM employees WHERE id = ?', [id]);
}

async function getEmployeeSalaryHistory(employeeId) {
  const receipts = await query(
    'SELECT * FROM salary_receipts WHERE employee_id = ? ORDER BY created_at DESC',
    [employeeId]
  );

  const configs = await query(
    'SELECT * FROM salary_configurations WHERE employee_id = ? LIMIT 1',
    [employeeId]
  );

  return {
    receipts,
    salaryConfig: configs[0] || null
  };
}

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeSalaryHistory
};
