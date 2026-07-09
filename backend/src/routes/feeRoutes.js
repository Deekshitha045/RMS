const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { previewFee, createFee, getFees, getFeeById, updateFee, downloadFeePdf, exportFeesExcel } = require('../controllers/feeController');

const router = express.Router();

router.get('/export', authMiddleware, exportFeesExcel);

router.post('/preview', authMiddleware, previewFee);
router.post('/', authMiddleware, createFee);
router.get('/', authMiddleware, getFees);
router.get('/:id', authMiddleware, getFeeById);
router.put('/:id', authMiddleware, updateFee);
router.get('/:id/pdf', authMiddleware, downloadFeePdf);

module.exports = router;