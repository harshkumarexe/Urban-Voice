const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── PROTECT: require valid JWT ────────────────────────────────────────────
exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token.';
      return res.status(401).json({ success: false, message: msg });
    }

    const user = await User.findById(decoded.id).select('-otp -otpExpiry');
    if (!user)       return res.status(401).json({ success: false, message: 'User not found.' });
    if (user.isBanned) return res.status(403).json({ success: false, message: 'Your account has been suspended.' });

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// ── AUTHORIZE: role-based access ──────────────────────────────────────────
exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: `Access denied for role: ${req.user.role}` });
  }
  next();
};

// ── GENERATE TOKEN ────────────────────────────────────────────────────────
exports.generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '30d' });
