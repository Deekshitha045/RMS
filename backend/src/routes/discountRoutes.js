const express = require('express');
const router = express.Router();
const controller = require('../controllers/discountController');

router.get('/', controller.getDiscounts);
router.post('/', controller.createDiscount);
router.delete('/:id', controller.deleteDiscount);

module.exports = router;
