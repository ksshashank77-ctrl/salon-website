const express = require('express');
const router = express.Router();
const { getAllServices, getService, createService, updateService, deleteService } = require('../controllers/servicesController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllServices);
router.get('/:id', getService);
router.post('/', protect, adminOnly, createService);
router.put('/:id', protect, adminOnly, updateService);
router.delete('/:id', protect, adminOnly, deleteService);

module.exports = router;
