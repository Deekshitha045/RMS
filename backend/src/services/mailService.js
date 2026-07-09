const { Resend } = require('resend');
const { config } = require('../config/env');

const resend = new Resend(config.mail.resendApiKey);

async function sendMail({ to, subject, text, html }) {
  try {
    const data = await resend.emails.send({
      from: config.mail.from,
      to,
      subject,
      text,
      html
    });
    console.log('Email sent:', data);
    return data;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
}

async function sendPasswordResetEmail(email, token) {
  const resetUrl = `${config.frontendUrl}/reset-password?token=${token}`;
  
  return sendMail({
    to: email,
    subject: 'Password Reset Request',
    text: `You requested a password reset. Please use the following link to reset your password: ${resetUrl}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #0c4a6e;">Password Reset Request</h2>
        <p>You requested to reset your password for <strong>${config.school.name}</strong>.</p>
        <p>Click the button below to set a new password. This link will expire in 1 hour.</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #0ea5e9; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 10px;">Reset Password</a>
        <p style="margin-top: 25px; font-size: 14px; color: #666;">If you did not request this, please ignore this email.</p>
      </div>
    `
  });
}

module.exports = {
  sendMail,
  sendPasswordResetEmail
};
