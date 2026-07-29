const { query } = require('../config/db');

async function getAllRefunds() {
  const rows = await query('SELECT * FROM refunds ORDER BY id DESC');
  return rows;
}

async function createRefund(data) {
  const { receipt_no, student_name, student_id, original_amount, refund_type, refund_amount, refund_date, refund_method, transaction_ref, reason, approved_by = 'Admin', notes } = data;

  // Validate refund_amount <= original_amount
  if (Number(refund_amount) > Number(original_amount)) {
    throw new Error('Refund amount cannot exceed original receipt paid amount.');
  }

  const randomNo = Math.floor(1000 + Math.random() * 9000);
  const refund_no = `REF-2026-${randomNo}`;

  const res = await query(
    `INSERT INTO refunds (refund_no, receipt_no, student_name, student_id, original_amount, refund_type, refund_amount, refund_date, refund_method, transaction_ref, reason, approved_by, processed_by, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      refund_no,
      receipt_no,
      student_name,
      student_id || null,
      Number(original_amount),
      refund_type,
      Number(refund_amount),
      refund_date || new Date().toISOString().slice(0, 10),
      refund_method || 'Bank Transfer',
      transaction_ref || null,
      reason,
      approved_by,
      approved_by,
      notes || null
    ]
  );

  // Update original receipt status to 'Refunded' or 'Partially Refunded'
  await query('UPDATE fee_receipts SET status = ? WHERE receipt_no = ?', ['Refunded', receipt_no]);

  return { id: res.insertId || res.lastID, refund_no };
}

module.exports = { getAllRefunds, createRefund };
