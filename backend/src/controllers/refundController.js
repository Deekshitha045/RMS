const model = require('../models/refundModel');

async function getRefunds(_req, res) {
  try {
    const data = await model.getAllRefunds();
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch refunds', error: error.message });
  }
}

async function processRefund(req, res) {
  try {
    const { receipt_no, student_name, original_amount, refund_amount, reason } = req.body;
    if (!receipt_no || !student_name || !original_amount || !refund_amount || !reason) {
      return res.status(400).json({ message: 'Receipt number, student name, original amount, refund amount, and reason are required' });
    }
    const result = await model.createRefund(req.body);
    return res.status(201).json({ message: 'Refund processed successfully', data: result });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to process refund' });
  }
}

module.exports = { getRefunds, processRefund };
