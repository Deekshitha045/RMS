const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { createPaymentOrder, verifyPayment, handleWebhook, getTransactions } = require('../controllers/paymentController');

// Public Webhook endpoint
router.post('/webhook', handleWebhook);

// Protected routes (Admin / Parent / Auth user)
router.post('/create-order', authMiddleware, createPaymentOrder);
router.post('/verify', authMiddleware, verifyPayment);
router.get('/transactions', authMiddleware, getTransactions);

module.exports = router;
