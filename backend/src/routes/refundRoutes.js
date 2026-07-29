const express = require('express');
const router = express.Router();
const controller = require('../controllers/refundController');

router.get('/', controller.getRefunds);
router.post('/', controller.processRefund);

module.exports = router;
