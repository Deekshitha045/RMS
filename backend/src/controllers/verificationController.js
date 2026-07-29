const { query } = require('../config/db');

/**
 * Mask sensitive string (e.g., "Rahul Sharma" -> "R***l S****a")
 */
function maskName(name) {
  if (!name) return '***';
  const parts = name.split(' ');
  return parts
    .map(p => (p.length > 2 ? p[0] + '*'.repeat(p.length - 2) + p[p.length - 1] : p[0] + '*'))
    .join(' ');
}

/**
 * 1. Verify Receipt via Public Token (QR Scan)
 */
async function verifyByToken(req, res) {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({ status: 'Invalid', message: 'Token parameter is required.' });
    }

    const tokenRows = await query('SELECT * FROM receipt_verification_tokens WHERE public_token = ?', [token]);
    if (tokenRows.length === 0) {
      return res.status(404).json({
        status: 'Not Found',
        message: 'Invalid receipt verification QR token. Receipt record not found.'
      });
    }

    const tokenData = tokenRows[0];
    const receiptNo = tokenData.receipt_no;
    const isFee = tokenData.receipt_type === 'Fee';

    let receipt = null;
    if (isFee) {
      const rows = await query('SELECT * FROM fee_receipts WHERE receipt_no = ?', [receiptNo]);
      if (rows.length > 0) receipt = rows[0];
    } else {
      const rows = await query('SELECT * FROM salary_receipts WHERE receipt_no = ?', [receiptNo]);
      if (rows.length > 0) receipt = rows[0];
    }

    if (!receipt) {
      return res.status(404).json({ status: 'Not Found', message: 'Original receipt record no longer exists.' });
    }

    // Log public verification access
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    await query(
      `INSERT INTO receipt_verification_logs (token, receipt_no, source_type, result, ip_address, user_agent)
       VALUES (?, ?, 'QR', ?, ?, ?)`,
      [token, receiptNo, tokenData.status, ip, req.headers['user-agent'] || '']
    );

    // Return masked essential public verification details
    return res.json({
      status: tokenData.status, // Valid, Cancelled, Refunded, Partially Refunded
      receipt_no: receipt.receipt_no,
      receipt_type: tokenData.receipt_type,
      date: isFee ? receipt.date : receipt.created_at,
      amount: isFee ? Number(receipt.amount) : Number(receipt.net_salary),
      payment_mode: isFee ? receipt.payment_mode : receipt.payment_method,
      class: isFee ? receipt.class : undefined,
      academic_year: isFee ? receipt.academic_year : undefined,
      student_name_masked: isFee ? maskName(receipt.student_name) : undefined,
      employee_name_masked: !isFee ? maskName(receipt.employee_name) : undefined,
      institution_name: 'DCS INTERNATIONAL SCHOOL',
      verified_at: new Date().toISOString(),
      cancellation_reason: receipt.status === 'Cancelled' ? receipt.cancellation_reason : undefined,
      cancelled_at: receipt.cancelled_at || undefined
    });
  } catch (error) {
    console.error('Verification error:', error);
    return res.status(500).json({ status: 'Verification Unavailable', message: error.message });
  }
}

/**
 * 2. Manual Verification via Receipt Number + Admission Number
 */
async function verifyManual(req, res) {
  try {
    const { receipt_no, admission_no } = req.body;
    if (!receipt_no || !admission_no) {
      return res.status(400).json({ message: 'Receipt number and Admission number are required.' });
    }

    const rows = await query(
      'SELECT * FROM fee_receipts WHERE receipt_no = ? AND admission_no = ?',
      [receipt_no.trim(), admission_no.trim()]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'Not Found',
        message: 'No matching receipt found for the provided details.'
      });
    }

    const receipt = rows[0];
    const tokenRows = await query('SELECT * FROM receipt_verification_tokens WHERE receipt_no = ?', [receipt.receipt_no]);
    const tokenData = tokenRows[0] || { status: receipt.status || 'Valid' };

    return res.json({
      status: tokenData.status,
      receipt_no: receipt.receipt_no,
      receipt_type: 'Fee',
      date: receipt.date,
      amount: Number(receipt.amount),
      payment_mode: receipt.payment_mode,
      class: receipt.class,
      academic_year: receipt.academic_year,
      student_name_masked: maskName(receipt.student_name),
      institution_name: 'DCS INTERNATIONAL SCHOOL',
      verified_at: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({ status: 'Verification Unavailable', message: error.message });
  }
}

module.exports = {
  verifyByToken,
  verifyManual
};
