const { query } = require('../config/db');

async function createSalaryReceipt(client, payload) {
  const sql = `INSERT INTO salary_receipts
      (receipt_no, employee_name, employee_id, basic_salary, allowances, deductions, net_salary, month, pdf_path, batch_id, amount_in_words, pdf_content)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  const [result] = await client.query(sql, [
    payload.receipt_no,
    payload.employee_name,
    payload.employee_id,
    payload.basic_salary,
    payload.allowances,
    payload.deductions,
    payload.net_salary,
    payload.month,
    payload.pdf_path,
    payload.batch_id || null,
    payload.amount_in_words,
    payload.pdf_content || null
  ]);
  return result.insertId;
}

async function getSalaryReceiptById(id) {
  const rows = await query('SELECT * FROM salary_receipts WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function listSalaryReceipts({ search = '', month = '', limit = 10, offset = 0 }) {
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const keywords = search.trim().split(/\s+/);
    const searchConditions = keywords.map(() => '(LOWER(employee_name) LIKE LOWER(?) OR LOWER(employee_id) LIKE LOWER(?) OR LOWER(receipt_no) LIKE LOWER(?))').join(' AND ');
    conditions.push(`(${searchConditions})`);
    
    keywords.forEach(word => {
      const val = `%${word}%`;
      params.push(val, val, val);
    });
  }

  if (month && month.trim()) {
    conditions.push('month LIKE ?');
    params.push(`%${month.trim()}%`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  
  // Use a more stable sort that works even if updated_at is null
  const rows = await query(
    `SELECT * FROM salary_receipts ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );
  
  const countRows = await query(`SELECT COUNT(*) AS total FROM salary_receipts ${whereClause}`, params);
  return { rows, total: Number(countRows[0].total) };
}

async function getSalarySummary() {
  const rows = await query(
    `SELECT
      COALESCE(SUM(net_salary), 0) AS totalSalaryPaid,
      COUNT(*) AS totalSalaryReceipts
     FROM salary_receipts`
  );
  return {
    totalSalaryPaid: Number(rows[0].totalSalaryPaid),
    totalSalaryReceipts: Number(rows[0].totalSalaryReceipts)
  };
}

async function getRecentSalary(limit = 5) {
  return query('SELECT * FROM salary_receipts ORDER BY created_at DESC, id DESC LIMIT ?', [limit]);
}

async function getSalaryReceiptByNo(receiptNo) {
  const rows = await query('SELECT * FROM salary_receipts WHERE receipt_no = ? LIMIT 1', [receiptNo]);
  return rows[0] || null;
}

async function listSalaryByBatchId(batchId, client = null) {
  const runner = client || { query };
  return runner.query('SELECT id, receipt_no, employee_name, employee_id, basic_salary, allowances, deductions, net_salary, month, pdf_path, batch_id, amount_in_words, created_at, updated_at FROM salary_receipts WHERE batch_id = ? ORDER BY id ASC', [batchId]);
}

async function listSalaryByBatchIdFull(batchId) {
  return query('SELECT * FROM salary_receipts WHERE batch_id = ? ORDER BY id ASC', [batchId]);
}

async function updateSalaryReceipt(id, payload) {
  await query(
    `UPDATE salary_receipts
     SET employee_name = ?, employee_id = ?, basic_salary = ?, allowances = ?, deductions = ?, net_salary = ?, month = ?, pdf_path = ?, pdf_content = ?
     WHERE id = ?`,
    [
      payload.employee_name,
      payload.employee_id,
      payload.basic_salary,
      payload.allowances,
      payload.deductions,
      payload.net_salary,
      payload.month,
      payload.pdf_path,
      payload.pdf_content,
      id
    ]
  );
}

async function createBulkSalaryReceiptsModel(client, records) {
  if (!records.length) return [];
  
  const chunkSize = 20;
  const results = [];
  
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    const sql = `INSERT INTO salary_receipts
        (receipt_no, employee_name, employee_id, basic_salary, allowances, deductions, net_salary, month, pdf_path, batch_id, amount_in_words)
       VALUES ?`;
    
    const values = chunk.map(r => [
      r.receipt_no,
      r.employee_name,
      r.employee_id,
      r.basic_salary,
      r.allowances,
      r.deductions,
      r.net_salary,
      r.month,
      r.pdf_path,
      r.batch_id || null,
      r.amount_in_words
    ]);

    const [result] = await client.query(sql, [values]);
    results.push(result);
  }
  
  return results;
}

module.exports = {
  createSalaryReceipt,
  createBulkSalaryReceiptsModel,
  getSalaryReceiptById,
  listSalaryReceipts,
  getSalarySummary,
  getRecentSalary,
  getSalaryReceiptByNo,
  listSalaryByBatchId,
  listSalaryByBatchIdFull,
  updateSalaryReceipt
};