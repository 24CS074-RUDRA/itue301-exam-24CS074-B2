const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const registerReminderListener = require('./listeners/reminderListener');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

dotenv.config();

const app = express();

// Global Middleware
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

// Health Check Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MediSlot API is running.',
    data: {
      project: 'MediSlot - Clinic Appointment Booking System',
      database: 'Prac_EXAM_AWDF',
    },
  });
});

// API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// Structured JSON 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler (must be registered last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const db = await connectDB();
  registerReminderListener();
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
  server.once('error', async (error) => {
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${PORT} is already in use. Check http://localhost:${PORT}/ for the running API.`
      : error.message);
    process.exitCode = 1;
    await db.disconnect();
  });
};

startServer();
