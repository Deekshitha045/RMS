const crypto = require('crypto');
const dayjs = require('dayjs');
const { query, withTransaction } = require('../config/db');
const { createProviderOrder, verifyRazorpaySignature, verifyWebhookSignature } = require('../services/paymentProvider');
const { generateFeePdf } = require('../utils/pdf');
const { getOrCreateVerificationToken } = require('../services/qrService');
const { logActivity } = require('../services/activityService');
const { sendFeeReceiptEmail } = require('../services/emailService');
const { notifyPaymentReceipt } = require('../services/notificationProvider');
const { formatReceiptNumber } = require('../utils/receiptNumber');

/**
 * 1. Create Payment Order (Initiated from Parent Portal or Admin Student Fee page)
 */
async function createPaymentOrder(req, res) {
  try {
    const { student_id, assignment_id, installment_id, amount, fee_categories, remarks } = req.body;

    if (!student_id || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Invalid payment parameters. Amount must be greater than 0.' });
    }

    // Fetch student details
    const studentRows = await query('SELECT * FROM students WHERE student_id = ?', [student_id]);
    if (studentRows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    const student = studentRows[0];

    // Generate internal unique payment ID
    const paymentId = 'PAY-' + dayjs().format('YYYYMMDD') + '-' + Math.floor(1000 + Math.random() * 9000);
    const idempotencyKey = req.headers['idempotency-key'] || 'idemp_' + crypto.randomBytes(8).toString('hex');

    // Create provider order via abstraction
    const orderResult = await createProviderOrder({
      paymentId,
      amount: Number(amount),
      currency: 'INR',
      description: `Fee Payment for ${student.name} (${student.admission_no})`,
      notes: { student_id, assignment_id, installment_id }
    });

    // Save pending record in online_payments
    await query(
      `INSERT INTO online_payments (
        payment_id, student_id, assignment_id, installment_id, amount, currency,
        payment_provider, provider_order_id, payment_status, created_by, idempotency_key, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Created', ?, ?, ?)`,
      [
        paymentId,
        student_id,
        assignment_id || null,
        installment_id || null,
        Number(amount),
        'INR',
        orderResult.provider,
        orderResult.orderId,
        req.user ? req.user.username : 'ParentPortal',
        idempotencyKey,
        JSON.stringify({ fee_categories: fee_categories || [], remarks: remarks || '' })
      ]
    );

    return res.json({
      success: true,
      payment_id: paymentId,
      order_id: orderResult.orderId,
      client_secret: orderResult.clientSecret,
      amount: Number(amount),
      currency: 'INR',
      key_id: orderResult.keyId,
      provider: orderResult.provider,
      student: {
        student_id: student.student_id,
        admission_no: student.admission_no,
        name: student.name,
        class: student.class,
        section: student.section,
        parent_name: student.parent_name,
        parent_email: student.parent_email,
        parent_phone: student.parent_phone
      }
    });
  } catch (error) {
    console.error('Error creating payment order:', error);
    return res.status(500).json({ message: 'Failed to create payment order', error: error.message });
  }
}

/**
 * 2. Verify Online Payment Signature & Process Transaction Server-Side
 */
async function verifyPayment(req, res) {
  try {
    const {
      payment_id,
      provider_order_id,
      provider_payment_id,
      provider_signature,
      payment_method
    } = req.body;

    if (!payment_id || !provider_payment_id) {
      return res.status(400).json({ message: 'Missing payment verification parameters.' });
    }

    // Fetch existing payment record
    const paymentRows = await query('SELECT * FROM online_payments WHERE payment_id = ?', [payment_id]);
    if (paymentRows.length === 0) {
      return res.status(404).json({ message: 'Payment record not found.' });
    }
    const payment = paymentRows[0];

    if (payment.payment_status === 'Successful') {
      return res.json({
        success: true,
        message: 'Payment already completed',
        payment_id: payment.payment_id,
        receipt_id: payment.receipt_id
      });
    }

    // Verify signature
    const isValid = verifyRazorpaySignature(provider_order_id || payment.provider_order_id, provider_payment_id, provider_signature);
    if (!isValid) {
      await query(
        `UPDATE online_payments SET payment_status = 'Failed', failure_reason = 'Invalid provider signature' WHERE payment_id = ?`,
        [payment_id]
      );
      return res.status(400).json({ message: 'Invalid payment signature. Verification failed.' });
    }

    // Process server-side transaction inside database transaction
    const result = await withTransaction(async (conn) => {
      // 1. Fetch Student & Fee Assignment
      const [studentRows] = await conn.query('SELECT * FROM students WHERE student_id = ?', [payment.student_id]);
      if (studentRows.length === 0) throw new Error('Student not found during payment processing');
      const student = studentRows[0];

      let assignment = null;
      if (payment.assignment_id) {
        const [assignRows] = await conn.query('SELECT * FROM student_fee_assignments WHERE id = ?', [payment.assignment_id]);
        if (assignRows.length > 0) assignment = assignRows[0];
      }

      // Generate Receipt Number (FEE-YYYY-XXXX)
      const [maxRows] = await conn.query('SELECT MAX(id) AS maxId FROM fee_receipts');
      const nextId = (maxRows[0]?.maxId || 0) + 1;
      const receiptNo = formatReceiptNumber('FEE', nextId);

      const metadata = payment.metadata ? JSON.parse(payment.metadata) : {};

      // 2. Create Fee Receipt Entry
      const today = new Date().toISOString().split('T')[0];
      const schoolYear = student.academic_year || '2026-2027';

      const [receiptInsert] = await conn.query(
        `INSERT INTO fee_receipts (
          receipt_no, student_id, admission_no, student_name, parent_name, class, section,
          academic_year, amount, payment_mode, date, status, transaction_ref, remarks, collected_by,
          installment_id, pdf_path
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, ?, ?, ?, ?)`,
        [
          receiptNo,
          student.student_id,
          student.admission_no,
          student.name,
          student.parent_name,
          student.class,
          student.section || 'A',
          schoolYear,
          payment.amount,
          payment_method || 'Online Gateway',
          today,
          provider_payment_id,
          metadata.remarks || 'Online fee payment via portal',
          req.user ? req.user.username : 'Online Gateway',
          payment.installment_id || null,
          `TEMP_RECEIPTS/fees/${receiptNo}.pdf`
        ]
      );
      const receiptId = receiptInsert.insertId;

      // 3. Update Fee Assignment & Installments
      if (assignment) {
        const newPaid = Number(assignment.paid_amount || 0) + Number(payment.amount);
        const newPending = Math.max(0, Number(assignment.total_fee || 0) - newPaid);
        const newStatus = newPending <= 0 ? 'Paid' : 'Partial';

        await conn.query(
          `UPDATE student_fee_assignments SET paid_amount = ?, pending_amount = ?, status = ? WHERE id = ?`,
          [newPaid, newPending, newStatus, assignment.id]
        );
      }

      if (payment.installment_id) {
        const [instRows] = await conn.query('SELECT * FROM fee_installments WHERE id = ?', [payment.installment_id]);
        if (instRows.length > 0) {
          const inst = instRows[0];
          const newInstPaid = Number(inst.paid_amount || 0) + Number(payment.amount);
          const instStatus = newInstPaid >= Number(inst.amount) ? 'Paid' : 'Partial';
          await conn.query(
            `UPDATE fee_installments SET paid_amount = ?, status = ? WHERE id = ?`,
            [newInstPaid, instStatus, inst.id]
          );
        }
      }

      // 4. Update online_payments status
      await conn.query(
        `UPDATE online_payments SET 
          payment_status = 'Successful',
          provider_payment_id = ?,
          provider_signature = ?,
          payment_method = ?,
          transaction_ref = ?,
          completed_at = CURRENT_TIMESTAMP,
          verified_at = CURRENT_TIMESTAMP,
          receipt_id = ?
         WHERE payment_id = ?`,
        [
          provider_payment_id,
          provider_signature || null,
          payment_method || 'Online Gateway',
          provider_payment_id,
          receiptId,
          payment_id
        ]
      );

      return { receiptId, receiptNo, student };
    });

    // 5. Post-transaction tasks (QR, PDF, Email, Notification, Timeline)
    const receiptRows = await query('SELECT * FROM fee_receipts WHERE id = ?', [result.receiptId]);
    const receipt = receiptRows[0];

    // Generate Verification Token
    await getOrCreateVerificationToken(receipt.receipt_no, 'Fee', receipt.student_id);

    // Generate PDF Buffer
    const pdfBuffer = await generateFeePdf(receipt);

    // Log Activity & Audit
    await logActivity({
      activity_type: 'Online Payment Successful',
      title: `Online Payment of ₹${receipt.amount} Received`,
      description: `Fee payment receipt ${receipt.receipt_no} generated for ${receipt.student_name} via ${payment_method || 'Online Gateway'}.`,
      actor_user_id: req.user ? req.user.parent_id || req.user.username || 'ParentPortal' : 'ParentPortal',
      actor_name: req.user ? req.user.name || req.user.full_name || req.user.username || 'Parent Portal' : 'Parent Portal',
      actor_role: req.user ? req.user.role : 'Parent',
      related_student_id: receipt.student_id,
      related_receipt_id: receipt.id,
      related_payment_id: payment.id,
      related_module: 'Fees',
      related_record_ref: receipt.receipt_no,
      icon_type: 'payment',
      visibility_scope: 'Parent Visible'
    });

    // Send Email & SMS/WhatsApp
    if (result.student.parent_email) {
      sendFeeReceiptEmail(receipt, result.student.parent_email, pdfBuffer).catch(e => console.error('Async email error:', e));
    }
    if (result.student.parent_phone) {
      notifyPaymentReceipt({
        studentName: result.student.name,
        amount: receipt.amount,
        receiptNumber: receipt.receipt_no,
        parentPhone: result.student.parent_phone
      }).catch(e => console.error('Async notification error:', e));
    }

    return res.json({
      success: true,
      message: 'Payment verified and receipt generated successfully!',
      payment_id,
      receipt_no: receipt.receipt_no,
      receipt
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({ message: 'Payment verification failed', error: error.message });
  }
}

/**
 * 3. Secure Webhook Handler
 */
async function handleWebhook(req, res) {
  try {
    const signature = req.headers['x-razorpay-signature'] || req.headers['stripe-signature'];
    const payload = req.body;

    const isValid = verifyWebhookSignature(payload, signature, config.payment.provider);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const eventId = payload.event_id || payload.id || 'evt_' + Date.now();
    const existing = await query('SELECT * FROM payment_events WHERE event_id = ?', [eventId]);
    if (existing.length > 0) {
      return res.json({ status: 'ignored', message: 'Event already processed' });
    }

    await query(
      `INSERT INTO payment_events (event_id, provider, event_type, payload, status) VALUES (?, ?, ?, ?, 'Processed')`,
      [eventId, config.payment.provider || 'Razorpay', payload.event || 'payment.authorized', JSON.stringify(payload)]
    );

    return res.json({ status: 'success' });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ message: 'Webhook processing failed' });
  }
}

/**
 * 4. List Online Payment Transactions
 */
async function getTransactions(req, res) {
  try {
    const { student_id, status } = req.query;
    let sql = `
      SELECT p.*, s.name AS student_name, s.admission_no, s.class
      FROM online_payments p
      LEFT JOIN students s ON p.student_id = s.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      sql += ' AND p.student_id = ?';
      params.push(student_id);
    }
    if (status) {
      sql += ' AND p.payment_status = ?';
      params.push(status);
    }

    sql += ' ORDER BY p.initiated_at DESC LIMIT 100';
    const rows = await query(sql, params);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch online transactions', error: error.message });
  }
}

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
  getTransactions
};
