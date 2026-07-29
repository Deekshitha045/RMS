const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { listActivities } = require('../controllers/activityController');

router.get('/', authMiddleware, listActivities);

module.exports = router;
