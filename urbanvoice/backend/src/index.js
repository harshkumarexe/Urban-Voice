const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// ── SOCKET.IO (Real-time updates) ──────────────────────────────────
const io = socketIO(server, {
  cors: { origin: process.env.CLIENT_URL || '*', methods: ['GET', 'POST'] }
});
// Attach io to every request so controllers can emit events
app.use((req, _, next) => { req.io = io; next(); });

// ── SECURITY MIDDLEWARE ────────────────────────────────────────────
app.use(helmet());
app.use(compression());

// Rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});
app.use('/api/', limiter);

// ── CORS ───────────────────────────────────────────────────────────
app.use(cors({
  origin: [process.env.CLIENT_URL || 'http://localhost:3000', 'http://localhost:8081'],
  credentials: true
}));

// ── BODY PARSING ───────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── LOGGING ────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ── ROUTES ─────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth.routes'));
app.use('/api/reports',   require('./routes/reports.routes'));
app.use('/api/users',     require('./routes/users.routes'));
app.use('/api/rewards',   require('./routes/rewards.routes'));
app.use('/api/feed',      require('./routes/feed.routes'));
app.use('/api/notifications', require('./routes/notifications.routes'));

// ── HEALTH CHECK ───────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status: 'OK',
  version: '1.0.0',
  timestamp: new Date().toISOString()
}));

// ── 404 HANDLER ────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.path} not found` }));

// ── ERROR HANDLER ──────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  if (process.env.NODE_ENV === 'development') console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ── SOCKET.IO EVENTS ───────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on('join_area', (area) => {
    socket.join(area); // Join geographic room for local alerts
    console.log(`📍 Socket ${socket.id} joined area: ${area}`);
  });

  socket.on('leave_area', (area) => socket.leave(area));

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// ── DATABASE + SERVER START ────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(PORT, () => {
      console.log(`🚀 Urban Voice server running on port ${PORT}`);
      console.log(`📡 Socket.IO ready`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = { app, io };
