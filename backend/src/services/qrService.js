const crypto = require('crypto');
const QRCode = require('qrcode');
const { query } = require('../config/db');
const { config } = require('../config/env');

/**
 * Generate a cryptographically secure random verification token
 */
function generateToken() {
  return 'rcpt_vrf_' + crypto.randomBytes(16).toString('hex');
}

/**
 * Create or get verification token for a receipt
 */
async function getOrCreateVerificationToken(receiptNo, receiptType = 'Fee', studentId = null, employeeId = null) {
  const existing = await query('SELECT * FROM receipt_verification_tokens WHERE receipt_no = ?', [receiptNo]);
  if (existing.length > 0) {
    return existing[0];
  }

  const token = generateToken();
  await query(
    `INSERT INTO receipt_verification_tokens (public_token, receipt_no, receipt_type, student_id, employee_id, status)
     VALUES (?, ?, ?, ?, ?, 'Valid')`,
    [token, receiptNo, receiptType, studentId, employeeId]
  );

  const created = await query('SELECT * FROM receipt_verification_tokens WHERE public_token = ?', [token]);
  return created[0];
}

/**
 * Revoke token when receipt is cancelled
 */
async function revokeVerificationToken(receiptNo) {
  await query(
    `UPDATE receipt_verification_tokens 
     SET status = 'Cancelled', revoked_at = CURRENT_TIMESTAMP 
     WHERE receipt_no = ?`,
    [receiptNo]
  );
}

/**
 * Update token status on refund
 */
async function updateVerificationTokenStatus(receiptNo, status = 'Refunded') {
  await query(
    `UPDATE receipt_verification_tokens 
     SET status = ? 
     WHERE receipt_no = ?`,
    [status, receiptNo]
  );
}

/**
 * Generate verification URL for a given public token
 */
function getVerificationUrl(publicToken) {
  const baseUrl = config.frontendUrl || 'http://localhost:5173';
  return `${baseUrl}/verify-receipt/${publicToken}`;
}

/**
 * Render QR Code Buffer for PDF integration
 */
async function generateQrCodeBuffer(verificationUrl) {
  try {
    const buffer = await QRCode.toBuffer(verificationUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 150,
      color: {
        dark: '#2E1065', // Deep purple accent matching school theme
        light: '#FFFFFF'
      }
    });
    return buffer;
  } catch (error) {
    console.error('Error generating QR code buffer:', error);
    return null;
  }
}

/**
 * Render QR Code DataURL for web preview
 */
async function generateQrCodeDataUrl(verificationUrl) {
  try {
    return await QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 200,
      color: {
        dark: '#2E1065',
        light: '#FFFFFF'
      }
    });
  } catch (error) {
    console.error('Error generating QR code data URL:', error);
    return null;
  }
}

module.exports = {
  generateToken,
  getOrCreateVerificationToken,
  revokeVerificationToken,
  updateVerificationTokenStatus,
  getVerificationUrl,
  generateQrCodeBuffer,
  generateQrCodeDataUrl
};
