const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const appointmentRoutes = require('./routes/appointments');
const serviceRoutes = require('./routes/services');
const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const notificationRoutes = require('./routes/notifications');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const path = require('path');

const app = express();

// ─── Serve Static Frontend ──────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'frontend')));

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Salon HRR API is running 🌸',
    version: '1.1.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      services: '/api/services',
      appointments: '/api/appointments',
      notifications: '/api/notifications',
    },
  });
});

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/notifications', notificationRoutes);

// ─── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
