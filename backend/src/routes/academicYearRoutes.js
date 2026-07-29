const express = require('express');
const router = express.Router();
const controller = require('../controllers/academicYearController');

router.get('/', controller.getYears);
router.post('/', controller.createYear);
router.put('/:id', controller.updateYear);
router.post('/:id/activate', controller.activateYear);
router.delete('/:id', controller.deleteYear);

module.exports = router;
