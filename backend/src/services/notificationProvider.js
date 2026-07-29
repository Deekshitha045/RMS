const { query } = require('../config/db');
const { config } = require('../config/env');

let twilioClient = null;

function getTwilioClient() {
  if (config.notifications.twilioSid && config.notifications.twilioToken) {
    if (!twilioClient) {
      try {
        const twilio = require('twilio');
        twilioClient = twilio(config.notifications.twilioSid, config.notifications.twilioToken);
      } catch (e) {
        console.warn('Twilio module not available or invalid credentials.');
      }
    }
  }
  return twilioClient;
}

/**
 * Check if user has opted in for the given channel
 */
async function checkUserPreference(userRefId, userType = 'Parent', channel = 'SMS') {
  try {
    const prefs = await query(
      'SELECT * FROM user_notification_preferences WHERE user_ref_id = ? AND user_type = ?',
      [userRefId, userType]
    );
    if (prefs.length === 0) return true; // Default to opted-in if no preference set

    const p = prefs[0];
    if (channel === 'SMS') return Boolean(p.receive_sms);
    if (channel === 'WhatsApp') return Boolean(p.receive_whatsapp);
    if (channel === 'Email') return Boolean(p.receive_email);
    if (channel === 'In-App') return Boolean(p.receive_in_app);
    return true;
  } catch (err) {
    return true;
  }
}

/**
 * Send SMS Notification
 */
async function sendSmsNotification({ recipientPhone, message, messageType, relatedRecord = null, userRefId = null }) {
  if (!recipientPhone) return { success: false, reason: 'No phone number' };

  if (userRefId) {
    const isAllowed = await checkUserPreference(userRefId, 'Parent', 'SMS');
    if (!isAllowed) {
      console.log(`[SMS Skipped] User ${userRefId} opted out of SMS.`);
      return { success: false, reason: 'Opted out' };
    }
  }

  let logId = null;
  try {
    const res = await query(
      `INSERT INTO notification_delivery_logs (channel, recipient, message_type, related_record, provider, status, attempt_count)
       VALUES ('SMS', ?, ?, ?, 'Twilio', 'Sent', 1)`,
      [recipientPhone, messageType, relatedRecord]
    );
    logId = res.insertId;

    const client = getTwilioClient();
    if (client && config.notifications.twilioPhone) {
      const result = await client.messages.create({
        body: message,
        from: config.notifications.twilioPhone,
        to: recipientPhone
      });
      await query(
        `UPDATE notification_delivery_logs SET provider_message_id = ?, status = 'Delivered', delivered_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [result.sid, logId]
      );
    } else {
      console.log(`[SMS Notification Simulated] To: ${recipientPhone} | Msg: "${message}"`);
      await query(
        `UPDATE notification_delivery_logs SET status = 'Sent', sent_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [logId]
      );
    }

    return { success: true, logId };
  } catch (error) {
    console.error('SMS notification error:', error);
    if (logId) {
      await query(
        `UPDATE notification_delivery_logs SET status = 'Failed', failed_at = CURRENT_TIMESTAMP, failure_reason = ? WHERE id = ?`,
        [error.message, logId]
      );
    }
    return { success: false, error: error.message };
  }
}

/**
 * Send WhatsApp Notification
 */
async function sendWhatsAppNotification({ recipientPhone, message, messageType, relatedRecord = null, userRefId = null }) {
  if (!recipientPhone) return { success: false, reason: 'No phone number' };

  if (userRefId) {
    const isAllowed = await checkUserPreference(userRefId, 'Parent', 'WhatsApp');
    if (!isAllowed) {
      console.log(`[WhatsApp Skipped] User ${userRefId} opted out of WhatsApp.`);
      return { success: false, reason: 'Opted out' };
    }
  }

  let logId = null;
  try {
    const res = await query(
      `INSERT INTO notification_delivery_logs (channel, recipient, message_type, related_record, provider, status, attempt_count)
       VALUES ('WhatsApp', ?, ?, ?, 'Twilio WhatsApp', 'Sent', 1)`,
      [recipientPhone, messageType, relatedRecord]
    );
    logId = res.insertId;

    const client = getTwilioClient();
    const fromWhatsapp = config.notifications.twilioWhatsapp || config.notifications.twilioPhone;

    if (client && fromWhatsapp) {
      const formattedTo = recipientPhone.startsWith('whatsapp:') ? recipientPhone : `whatsapp:${recipientPhone}`;
      const formattedFrom = fromWhatsapp.startsWith('whatsapp:') ? fromWhatsapp : `whatsapp:${fromWhatsapp}`;

      const result = await client.messages.create({
        body: message,
        from: formattedFrom,
        to: formattedTo
      });
      await query(
        `UPDATE notification_delivery_logs SET provider_message_id = ?, status = 'Delivered', delivered_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [result.sid, logId]
      );
    } else {
      console.log(`[WhatsApp Notification Simulated] To: ${recipientPhone} | Msg: "${message}"`);
      await query(
        `UPDATE notification_delivery_logs SET status = 'Sent', sent_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [logId]
      );
    }

    return { success: true, logId };
  } catch (error) {
    console.error('WhatsApp notification error:', error);
    if (logId) {
      await query(
        `UPDATE notification_delivery_logs SET status = 'Failed', failed_at = CURRENT_TIMESTAMP, failure_reason = ? WHERE id = ?`,
        [error.message, logId]
      );
    }
    return { success: false, error: error.message };
  }
}

/**
 * High-level helper for fee payment receipt notification (SMS & WhatsApp)
 */
async function notifyPaymentReceipt({ studentName, amount, receiptNumber, parentPhone, parentUserRef = null }) {
  const smsMsg = `Payment of Rs.${Number(amount).toLocaleString('en-IN')} received for ${studentName}. Receipt: ${receiptNumber}. Thank you - ${config.school.name}`;
  
  if (parentPhone) {
    await sendSmsNotification({
      recipientPhone: parentPhone,
      message: smsMsg,
      messageType: 'Payment Confirmation',
      relatedRecord: receiptNumber,
      userRefId: parentUserRef
    });

    await sendWhatsAppNotification({
      recipientPhone: parentPhone,
      message: smsMsg,
      messageType: 'Payment Confirmation',
      relatedRecord: receiptNumber,
      userRefId: parentUserRef
    });
  }
}

module.exports = {
  checkUserPreference,
  sendSmsNotification,
  sendWhatsAppNotification,
  notifyPaymentReceipt
};
