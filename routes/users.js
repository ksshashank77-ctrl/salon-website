const express = require('express');
const router = express.Router();
const { getAllUsers, getMe, updateMe } = require('../controllers/usersController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);

router.get('/', adminOnly, getAllUsers);
router.get('/me', getMe);
router.put('/me', updateMe);

module.exports = router;
