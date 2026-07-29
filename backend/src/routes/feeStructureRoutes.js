const express = require('express');
const router = express.Router();
const controller = require('../controllers/feeStructureController');

router.get('/', controller.listStructures);
router.post('/', controller.createStructure);
router.delete('/:id', controller.deleteStructure);
router.get('/categories', controller.getCategories);

module.exports = router;
