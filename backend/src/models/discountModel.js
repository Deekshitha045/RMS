const { query } = require('../config/db');

async function getAllDiscounts() {
  const rows = await query('SELECT * FROM discounts ORDER BY id DESC');
  return rows;
}

async function createDiscount(data) {
  const { name, discount_type, value, academic_year, fee_category, start_date, end_date, approval_status = 'Approved', approved_by = 'Admin', reason = '', notes = '' } = data;

  const res = await query(
    `INSERT INTO discounts (name, discount_type, value, academic_year, fee_category, start_date, end_date, approval_status, approved_by, reason, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, discount_type, Number(value), academic_year || null, fee_category || null, start_date || null, end_date || null, approval_status, approved_by, reason, notes]
  );
  return res.insertId || res.lastID;
}

async function deleteDiscount(id) {
  await query('DELETE FROM discounts WHERE id = ?', [id]);
}

module.exports = { getAllDiscounts, createDiscount, deleteDiscount };
