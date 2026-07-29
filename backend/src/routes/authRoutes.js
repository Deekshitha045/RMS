const express = require('express');
const { login, forgotPassword, resetPassword, changePassword, adminResetUserPassword, seedDemo, listUsers, createUserController } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/change-password', authMiddleware, changePassword);
router.get('/users', authMiddleware, listUsers);
router.post('/users', authMiddleware, createUserController);
router.post('/users/:id/reset-password', authMiddleware, adminResetUserPassword);
router.post('/seed-demo', seedDemo);

module.exports = router;