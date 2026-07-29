const nodemailer = require('nodemailer');
const { Resend } = require('resend');
const { query } = require('../config/db');
const { config } = require('../config/env');

let nodemailerTransporter = null;

function getTransporter() {
  if (config.mail.smtpUser && config.mail.smtpPass) {
    if (!nodemailerTransporter) {
      nodemailerTransporter = nodemailer.createTransport({
        host: config.mail.smtpHost || 'smtp.gmail.com',
        port: config.mail.smtpPort || 587,
        secure: config.mail.smtpSecure || false,
        auth: {
          user: config.mail.smtpUser,
          pass: config.mail.smtpPass
        }
      });
    }
    return nodemailerTransporter;
  }
  return null;
}

async function sendEmail({
  recipient,
  email_type,
  subject,
  html,
  text,
  student_id = null,
  employee_id = null,
  receipt_id = null,
  attachments = []
}) {
  let logId = null;
  try {
    const res = await query(
      `INSERT INTO email_logs (recipient, email_type, student_id, employee_id, receipt_id, subject, provider, status, attempt_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Sending', 1)`,
      [recipient, email_type, student_id, employee_id, receipt_id, subject, config.mail.smtpUser ? 'SMTP' : 'Resend']
    );
    logId = res.insertId;

    const fromAddress = config.mail.from || 'noreply@schoolsystem.org';
    let sentSuccess = false;

    // Try Nodemailer SMTP first if user configured
    const transporter = getTransporter();
    if (transporter) {
      await transporter.sendMail({
        from: `"${config.school.name}" <${fromAddress}>`,
        to: recipient,
        subject,
        html,
        text,
        attachments
      });
      sentSuccess = true;
    } else if (config.mail.resendApiKey && !config.mail.resendApiKey.startsWith('re_dummy')) {
      // Fallback to Resend API
      const resend = new Resend(config.mail.resendApiKey);
      await resend.emails.send({
        from: `"${config.school.name}" <${fromAddress}>`,
        to: recipient,
        subject,
        html,
        text
      });
      sentSuccess = true;
    } else {
      console.log(`[Email Service Simulation] Email queued/sent to ${recipient}: "${subject}"`);
      sentSuccess = true;
    }

    if (sentSuccess && logId) {
      await query(
        `UPDATE email_logs SET status = 'Sent', sent_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [logId]
      );
    }
    return { success: true, logId };
  } catch (error) {
    console.error('Email dispatch error:', error);
    if (logId) {
      await query(
        `UPDATE email_logs SET status = 'Failed', failed_at = CURRENT_TIMESTAMP, failure_reason = ? WHERE id = ?`,
        [error.message, logId]
      );
    }
    return { success: false, error: error.message };
  }
}

async function sendFeeReceiptEmail(receipt, recipientEmail, pdfBuffer = null) {
  if (!recipientEmail) return;

  const subject = `Fee Payment Receipt - ${receipt.receipt_no} | ${config.school.name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #4C1D95; color: #FFFFFF; padding: 20px; text-align: center;">
        <h2 style="margin: 0;">${config.school.name}</h2>
        <p style="margin: 5px 0 0; opacity: 0.9;">Fee Payment Confirmation</p>
      </div>
      <div style="padding: 24px; color: #374151;">
        <p>Dear Parent / Guardian,</p>
        <p>Thank you for your fee payment. The payment has been processed successfully.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #F9FAFB;">
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Receipt Number:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${receipt.receipt_no}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Student Name:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${receipt.student_name}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Class / Section:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${receipt.class} ${receipt.section || ''}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Amount Paid:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold; color: #047857;">₹${Number(receipt.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Payment Date:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${new Date(receipt.date).toLocaleDateString('en-IN')}</td>
          </tr>
        </table>
        
        <p>Your official receipt PDF is attached to this email. You can also verify this receipt online using the QR code on the document.</p>
        <p style="margin-top: 30px; font-size: 12px; color: #6B7280; text-align: center;">This is an automated system email from ${config.school.name}. Please do not reply directly to this address.</p>
      </div>
    </div>
  `;

  const attachments = pdfBuffer ? [
    {
      filename: `${receipt.receipt_no}.pdf`,
      content: pdfBuffer
    }
  ] : [];

  return await sendEmail({
    recipient: recipientEmail,
    email_type: 'Fee Payment Confirmation',
    subject,
    html,
    student_id: receipt.student_id,
    receipt_id: receipt.id,
    attachments
  });
}

async function sendSalarySlipEmail(receipt, employeeEmail, pdfBuffer = null) {
  if (!employeeEmail) return;

  const subject = `Salary Slip - ${receipt.month} | ${config.school.name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #4C1D95; color: #FFFFFF; padding: 20px; text-align: center;">
        <h2 style="margin: 0;">${config.school.name}</h2>
        <p style="margin: 5px 0 0; opacity: 0.9;">Salary Slip Notification</p>
      </div>
      <div style="padding: 24px; color: #374151;">
        <p>Dear ${receipt.employee_name},</p>
        <p>Your salary slip for <strong>${receipt.month}</strong> has been generated.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #F9FAFB;">
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Receipt Number:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${receipt.receipt_no}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Employee ID:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB;">${receipt.employee_id}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold;">Net Salary:</td>
            <td style="padding: 10px; border: 1px solid #E5E7EB; font-weight: bold; color: #047857;">₹${Number(receipt.net_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
          </tr>
        </table>
        
        <p>Your salary slip document is attached to this email.</p>
        <p style="margin-top: 30px; font-size: 12px; color: #6B7280; text-align: center;">Confidential notification for ${receipt.employee_name}.</p>
      </div>
    </div>
  `;

  const attachments = pdfBuffer ? [
    {
      filename: `Salary_Slip_${receipt.receipt_no}.pdf`,
      content: pdfBuffer
    }
  ] : [];

  return await sendEmail({
    recipient: employeeEmail,
    email_type: 'Salary Slip Notification',
    subject,
    html,
    employee_id: receipt.employee_id,
    receipt_id: receipt.id,
    attachments
  });
}

module.exports = {
  sendEmail,
  sendFeeReceiptEmail,
  sendSalarySlipEmail
};
