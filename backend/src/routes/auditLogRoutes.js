const express = require('express');
const router = express.Router();
const controller = require('../controllers/auditLogController');

router.get('/', controller.listAuditLogs);

module.exports = router;
