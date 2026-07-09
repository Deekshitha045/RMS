const { query } = require('../config/db');

async function createFeeReceipt(client, payload) {
  const sql = `INSERT INTO fee_receipts
      (receipt_no, student_name, parent_name, class, academic_year, amount, amount_in_words, payment_mode, date, 
       school_maintenance_fee, term_fee, tuition_fee, computer_fee, library_fee, lab_fee, smart_class_fee, sports_games_fee, others_fee, 
       remarks, pdf_path, pdf_content)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const [result] = await client.query(sql, [
    payload.receipt_no,
    payload.student_name,
    payload.parent_name,
    payload.class,
    payload.academic_year,
    payload.amount,
    payload.amount_in_words,
    payload.payment_mode,
    payload.date,
    payload.school_maintenance_fee || 0,
    payload.term_fee || 0,
    payload.tuition_fee || 0,
    payload.computer_fee || 0,
    payload.library_fee || 0,
    payload.lab_fee || 0,
    payload.smart_class_fee || 0,
    payload.sports_games_fee || 0,
    payload.others_fee || 0,
    payload.remarks,
    payload.pdf_path,
    payload.pdf_content
  ]);
  return result.insertId;
}

async function updateFeeReceipt(id, payload) {
  await query(
    `UPDATE fee_receipts
     SET student_name = ?, parent_name = ?, class = ?, academic_year = ?, amount = ?, amount_in_words = ?, payment_mode = ?, date = ?, 
         school_maintenance_fee = ?, term_fee = ?, tuition_fee = ?, computer_fee = ?, library_fee = ?, lab_fee = ?, 
         smart_class_fee = ?, sports_games_fee = ?, others_fee = ?, remarks = ?, pdf_path = ?, pdf_content = ?
     WHERE id = ?`,
    [
      payload.student_name,
      payload.parent_name,
      payload.class,
      payload.academic_year,
      payload.amount,
      payload.amount_in_words,
      payload.payment_mode,
      payload.date,
      payload.school_maintenance_fee || 0,
      payload.term_fee || 0,
      payload.tuition_fee || 0,
      payload.computer_fee || 0,
      payload.library_fee || 0,
      payload.lab_fee || 0,
      payload.smart_class_fee || 0,
      payload.sports_games_fee || 0,
      payload.others_fee || 0,
      payload.remarks,
      payload.pdf_path,
      payload.pdf_content,
      id
    ]
  );
}

async function getFeeReceiptById(id) {
  const rows = await query('SELECT * FROM fee_receipts WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function listFeeReceipts({ search = '', startDate = '', endDate = '', limit = 10, offset = 0 }) {
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const keywords = search.trim().split(/\s+/);
    const searchConditions = keywords.map(() => '(LOWER(student_name) LIKE LOWER(?) OR LOWER(receipt_no) LIKE LOWER(?))').join(' AND ');
    conditions.push(`(${searchConditions})`);
    
    keywords.forEach(word => {
      const val = `%${word}%`;
      params.push(val, val);
    });
  }

  if (startDate) {
    conditions.push('date >= ?');
    params.push(startDate);
  }

  if (endDate) {
    conditions.push('date <= ?');
    params.push(endDate);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await query(
    `SELECT * FROM fee_receipts ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );
  const countRows = await query(`SELECT COUNT(*) AS total FROM fee_receipts ${whereClause}`, params);
  return { rows, total: Number(countRows[0].total) };
}

async function getFeeSummary() {
  const rows = await query(
    `SELECT
      COALESCE(SUM(amount), 0) AS totalFeesCollected,
      COUNT(*) AS totalReceipts
     FROM fee_receipts`
  );
  return {
    totalFeesCollected: Number(rows[0].totalFeesCollected),
    totalReceipts: Number(rows[0].totalReceipts)
  };
}

async function getRecentFees(limit = 5) {
  return query('SELECT * FROM fee_receipts ORDER BY created_at DESC, id DESC LIMIT ?', [limit]);
}

async function getFeeReceiptByNo(receiptNo) {
  const rows = await query('SELECT * FROM fee_receipts WHERE receipt_no = ? LIMIT 1', [receiptNo]);
  return rows[0] || null;
}

module.exports = {
  createFeeReceipt,
  updateFeeReceipt,
  getFeeReceiptById,
  listFeeReceipts,
  getFeeSummary,
  getRecentFees,
  getFeeReceiptByNo
};