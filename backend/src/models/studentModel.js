const { query } = require('../config/db');

async function getStudents({ search = '', className = '', section = '', academicYear = '', status = '', limit = 10, offset = 0 }) {
  let sql = 'SELECT * FROM students WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (name LIKE ? OR student_id LIKE ? OR admission_no LIKE ? OR parent_name LIKE ? OR parent_phone LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }
  if (className) {
    sql += ' AND class = ?';
    params.push(className);
  }
  if (section) {
    sql += ' AND section = ?';
    params.push(section);
  }
  if (academicYear) {
    sql += ' AND academic_year = ?';
    params.push(academicYear);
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

async function getStudentById(id) {
  const rows = await query('SELECT * FROM students WHERE id = ? OR student_id = ? OR admission_no = ?', [id, id, id]);
  return rows[0] || null;
}

async function createStudent(data) {
  const {
    student_id,
    admission_no,
    name,
    gender = 'Male',
    dob,
    class: className,
    section = 'A',
    roll_no,
    academic_year,
    parent_name,
    parent_phone,
    parent_email,
    address,
    admission_date,
    status = 'Active',
    photo_url
  } = data;

  // Check duplicate student_id / admission_no
  const existing = await query(
    'SELECT id FROM students WHERE student_id = ? OR admission_no = ?',
    [student_id, admission_no]
  );
  if (existing.length > 0) {
    throw new Error('Student ID or Admission Number already exists.');
  }

  const res = await query(
    `INSERT INTO students 
     (student_id, admission_no, name, gender, dob, class, section, roll_no, academic_year, parent_name, parent_phone, parent_email, address, admission_date, status, photo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      student_id,
      admission_no,
      name,
      gender,
      dob || null,
      className,
      section,
      roll_no || null,
      academic_year,
      parent_name,
      parent_phone,
      parent_email || null,
      address || null,
      admission_date || null,
      status,
      photo_url || null
    ]
  );
  return res.insertId || res.lastID;
}

async function updateStudent(id, data) {
  const {
    student_id,
    admission_no,
    name,
    gender,
    dob,
    class: className,
    section,
    roll_no,
    academic_year,
    parent_name,
    parent_phone,
    parent_email,
    address,
    admission_date,
    status,
    photo_url
  } = data;

  // Check duplicate student_id / admission_no for other records
  const existing = await query(
    'SELECT id FROM students WHERE (student_id = ? OR admission_no = ?) AND id != ?',
    [student_id, admission_no, id]
  );
  if (existing.length > 0) {
    throw new Error('Student ID or Admission Number already assigned to another student.');
  }

  await query(
    `UPDATE students
     SET student_id=?, admission_no=?, name=?, gender=?, dob=?, class=?, section=?, roll_no=?, academic_year=?, parent_name=?, parent_phone=?, parent_email=?, address=?, admission_date=?, status=?, photo_url=?
     WHERE id=?`,
    [
      student_id,
      admission_no,
      name,
      gender,
      dob || null,
      className,
      section,
      roll_no,
      academic_year,
      parent_name,
      parent_phone,
      parent_email,
      address,
      admission_date || null,
      status,
      photo_url || null,
      id
    ]
  );
}

async function deleteStudent(id) {
  await query('DELETE FROM students WHERE id = ?', [id]);
}

async function getStudentFinancialSummary(studentId) {
  // Receipts for student
  const receipts = await query(
    'SELECT * FROM fee_receipts WHERE student_id = ? OR admission_no = ? OR student_name IN (SELECT name FROM students WHERE id = ? OR student_id = ?) ORDER BY date DESC',
    [studentId, studentId, studentId, studentId]
  );

  // Discounts
  const discounts = await query(
    'SELECT * FROM student_discounts WHERE student_id = ? ORDER BY created_at DESC',
    [studentId]
  );

  // Fine Waivers
  const waivers = await query(
    'SELECT * FROM fine_waivers WHERE student_id = ? ORDER BY created_at DESC',
    [studentId]
  );

  // Refunds
  const refunds = await query(
    'SELECT * FROM refunds WHERE student_id = ? ORDER BY created_at DESC',
    [studentId]
  );

  let totalPaid = 0;
  let totalDiscounts = 0;
  let totalFines = 0;
  let totalRefunds = 0;

  receipts.forEach((r) => {
    if (r.status !== 'Cancelled') {
      totalPaid += Number(r.amount || 0);
      totalDiscounts += Number(r.discount_amount || 0);
      totalFines += Number(r.fine_amount || 0);
    }
  });

  refunds.forEach((ref) => {
    totalRefunds += Number(ref.refund_amount || 0);
  });

  return {
    receipts,
    discounts,
    waivers,
    refunds,
    totalPaid,
    totalDiscounts,
    totalFines,
    totalRefunds
  };
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentFinancialSummary
};
