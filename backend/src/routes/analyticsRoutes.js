const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { getAdvancedAnalytics } = require('../controllers/analyticsController');

router.get('/advanced', authMiddleware, getAdvancedAnalytics);

module.exports = router;
