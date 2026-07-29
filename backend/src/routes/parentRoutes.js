const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  parentLogin,
  getParentProfile,
  getLinkedChildren,
  getChildFeeDetails,
  updateParentProfile,
  createParentAccount,
  listParents,
  toggleParentStatus,
  resetParentPassword
} = require('../controllers/parentController');

// Parent Auth Public Route
router.post('/login', parentLogin);

// Protected Parent Routes
router.get('/profile', authMiddleware, getParentProfile);
router.put('/profile', authMiddleware, updateParentProfile);
router.get('/children', authMiddleware, getLinkedChildren);
router.get('/children/:student_id/fee-details', authMiddleware, getChildFeeDetails);

// Admin Management of Parent Accounts
router.post('/create', authMiddleware, createParentAccount);
router.get('/list', authMiddleware, listParents);
router.put('/:id/status', authMiddleware, toggleParentStatus);
router.put('/:id/password', authMiddleware, resetParentPassword);

module.exports = router;
