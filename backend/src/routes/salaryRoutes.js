const express = require('express');
const multer = require('multer');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  previewManualSalary,
  createManualSalary,
  bulkGenerateSalary,
  uploadSalary,
  getSalary,
  getSalaryById,
  downloadSalaryPdf,
  downloadSalaryBatch,
  getBatchProgress,
  exportSalaryExcel,
  updateSalary
} = require('../controllers/salaryController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /xlsx|xls|csv/;
    const extOk = allowed.test(file.originalname.toLowerCase());
    if (!extOk) return cb(new Error('Only Excel or CSV files are allowed'));
    cb(null, true);
  }
});

const router = express.Router();

router.get('/export', authMiddleware, exportSalaryExcel);

router.post('/manual/preview', authMiddleware, previewManualSalary);
router.post('/manual', authMiddleware, createManualSalary);
router.post('/bulk-generate', authMiddleware, bulkGenerateSalary);
router.post('/upload', authMiddleware, upload.single('file'), uploadSalary);
router.get('/', authMiddleware, getSalary);
router.get('/:id', authMiddleware, getSalaryById);
router.get('/:id/pdf', authMiddleware, downloadSalaryPdf);
router.put('/:id', authMiddleware, updateSalary);
router.get('/batch/:batchId/download', authMiddleware, downloadSalaryBatch);
router.get('/batch/:batchId/progress', authMiddleware, getBatchProgress);

module.exports = router;