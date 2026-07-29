const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/authMiddleware');
const { getSettings, updateSetting, uploadSettingImage, testEmail, testSms, testGateway } = require('../controllers/settingsController');

const router = express.Router();

// Configure multer for settings images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.resolve(__dirname, '..', '..', 'uploads', 'settings');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 1024 * 1024 * 2 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images (JPEG/JPG/PNG) are allowed'));
  }
});

router.get('/', authMiddleware, getSettings);
router.post('/', authMiddleware, updateSetting);
router.post('/upload/:type', authMiddleware, upload.single('image'), uploadSettingImage);
router.post('/test-email', authMiddleware, testEmail);
router.post('/test-sms', authMiddleware, testSms);
router.post('/test-gateway', authMiddleware, testGateway);

module.exports = router;
