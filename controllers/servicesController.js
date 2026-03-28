const Service = require('../models/services');

// GET /api/services
exports.getAllServices = async (req, res) => {
  try {
    const filter = { available: true };
    if (req.query.category) filter.category = req.query.category;
    const services = await Service.find(filter);
    res.json({ status: 'success', count: services.length, data: services });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// GET /api/services/:id
exports.getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ status: 'error', message: 'Service not found' });
    res.json({ status: 'success', data: service });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// POST /api/services  (admin only)
exports.createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ status: 'success', data: service });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

// PUT /api/services/:id  (admin only)
exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!service) return res.status(404).json({ status: 'error', message: 'Service not found' });
    res.json({ status: 'success', data: service });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

// DELETE /api/services/:id  (admin only) - soft delete
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { available: false },
      { new: true }
    );
    if (!service) return res.status(404).json({ status: 'error', message: 'Service not found' });
    res.json({ status: 'success', message: 'Service removed' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
