const express = require('express');
const router = express.Router();
const { verifyByToken, verifyManual } = require('../controllers/verificationController');

// Unauthenticated Public Verification Endpoints
router.get('/verify-token/:token', verifyByToken);
router.post('/verify-manual', verifyManual);

module.exports = router;
