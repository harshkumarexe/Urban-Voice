// ── auth.routes.js ────────────────────────────────────────────────────────
const express = require('express');
const r = express.Router();
const c = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

r.post('/send-otp',    c.sendOTP);
r.post('/verify-otp', c.verifyOTP);
r.post('/google',     c.googleAuth);
r.get('/me',          protect, c.getMe);
r.put('/profile',     protect, upload.single('avatar'), c.updateProfile);

module.exports = r;
