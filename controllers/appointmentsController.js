const Appointment = require('../models/appointments');
const Service = require('../models/services');

// GET /api/appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const appointments = await Appointment.find(filter)
      .populate('user', 'name email phone')
      .populate('service', 'name category price duration')
      .sort('-createdAt');
    res.json({ status: 'success', count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// GET /api/appointments/:id
exports.getAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('service', 'name category price duration');
    if (!appt) return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    if (req.user.role !== 'admin' && appt.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'Access denied' });
    }
    res.json({ status: 'success', data: appt });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// POST /api/appointments
exports.createAppointment = async (req, res) => {
  try {
    const { clientName, clientPhone, serviceId, date, time, notes } = req.body;
    
    if (!serviceId || !date || !time) {
      return res.status(400).json({ status: 'error', message: 'serviceId, date, time are required' });
    }

    let service;
    const mongoose = require('mongoose');
    if (mongoose.Types.ObjectId.isValid(serviceId)) {
      service = await Service.findById(serviceId);
    } else {
      // Fallback: search by name (case-insensitive) if frontend sent a string name
      service = await Service.findOne({ name: { $regex: new RegExp(`^${serviceId}$`, 'i') } });
    }

    if (!service || !service.available) {
      return res.status(404).json({ status: 'error', message: 'Service not found or unavailable' });
    }

    let userId;
    if (req.user) {
      userId = req.user._id;
    } else {
      if (!clientName || !clientPhone) {
        return res.status(400).json({ status: 'error', message: 'clientName and clientPhone are required for guest booking' });
      }
      const User = require('../models/users');
      // Create a guest user (can use fake email)
      const fakeEmail = `guest_${Date.now()}@alpha.com`;
      const guestUser = await User.create({
        name: clientName,
        phone: clientPhone,
        email: fakeEmail,
        password: 'GuestPassword123!',
        role: 'customer'
      });
      userId = guestUser._id;
    }

    const appt = await Appointment.create({
      user: userId,
      service: service._id, // Use the resolved service ID
      date,
      time,
      notes: notes || '',
    });
    
    await appt.populate('service', 'name category price duration');
    await appt.populate('user', 'name phone email');
    
    // Notify Admins
    const notificationController = require('../controllers/notificationController');
    notificationController.sendToAdmin(
      'New Appointment!',
      `${appt.user.name} booked ${appt.service.name} for ${appt.date} at ${appt.time}`,
      '/admin.html'
    );
    
    res.status(201).json({ status: 'success', data: appt });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

// PATCH /api/appointments/:id/status  (admin only)
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ status: 'error', message: `status must be one of: ${validStatuses.join(', ')}` });
    }
    const appt = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('user', 'name email')
      .populate('service', 'name');
    if (!appt) return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    res.json({ status: 'success', data: appt });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// DELETE /api/appointments/:id (cancel)
exports.cancelAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    if (req.user.role !== 'admin' && appt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'Access denied' });
    }
    appt.status = 'cancelled';
    await appt.save();
    res.json({ status: 'success', message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
