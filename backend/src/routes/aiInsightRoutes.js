const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { listInsights, refreshInsights, setInsightStatus } = require('../controllers/aiInsightController');

router.get('/', authMiddleware, listInsights);
router.post('/refresh', authMiddleware, refreshInsights);
router.put('/:id/status', authMiddleware, setInsightStatus);

module.exports = router;
