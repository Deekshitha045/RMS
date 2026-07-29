const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  getBackups,
  createBackup,
  downloadBackup,
  restoreBackup
} = require('../controllers/backupController');

router.get('/', authMiddleware, getBackups);
router.post('/create', authMiddleware, createBackup);
router.get('/download/:id', authMiddleware, downloadBackup);
router.post('/restore/:id', authMiddleware, restoreBackup);

module.exports = router;
