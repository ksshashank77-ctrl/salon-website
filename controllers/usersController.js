const User = require('../models/users');

// GET /api/users  (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ status: 'success', count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// GET /api/users/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ status: 'success', data: user });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// PUT /api/users/me
exports.updateMe = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (password) user.password = password;

    await user.save();
    
    // Convert to object and delete password before sending response
    const userObj = user.toObject();
    delete userObj.password;

    res.json({ status: 'success', data: userObj });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
