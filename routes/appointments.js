const express = require('express');
const router = express.Router();
const {
  getAllAppointments,
  getAppointment,
  createAppointment,
  updateStatus,
  cancelAppointment,
} = require('../controllers/appointmentsController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getAllAppointments);
router.post('/', createAppointment);
router.get('/:id', protect, getAppointment);
router.patch('/:id/status', protect, adminOnly, updateStatus);
router.delete('/:id', protect, cancelAppointment);

module.exports = router;
