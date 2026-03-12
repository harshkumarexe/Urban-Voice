const twilio = require('twilio');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth.middleware');

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Helper: generate 6-digit OTP
const makeOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// ── STEP 1: SEND OTP ──────────────────────────────────────────────────────
// POST /api/auth/send-otp
exports.sendOTP = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required' });

    const otp = makeOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Find or create user
    let user = await User.findOne({ phone }).select('+otp +otpExpiry');
    if (!user) {
      user = new User({ phone, name: 'New User' });
    }
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send SMS via Twilio (skip in dev mode, just log)
    if (process.env.NODE_ENV === 'production') {
      await twilioClient.messages.create({
        body: `Your UrbanVoice OTP is: ${otp}. Valid for 10 minutes. Do not share.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });
    } else {
      console.log(`🔑 DEV OTP for ${phone}: ${otp}`);
    }

    res.json({
      success: true,
      message: 'OTP sent successfully',
      // Only return OTP in development for easy testing
      ...(process.env.NODE_ENV === 'development' && { devOtp: otp }),
    });
  } catch (err) { next(err); }
};

// ── STEP 2: VERIFY OTP + LOGIN/REGISTER ───────────────────────────────────
// POST /api/auth/verify-otp
exports.verifyOTP = async (req, res, next) => {
  try {
    const { phone, otp, name, fcmToken } = req.body;
    if (!phone || !otp) return res.status(400).json({ success: false, message: 'Phone and OTP are required' });

    const user = await User.findOne({ phone }).select('+otp +otpExpiry');
    if (!user) return res.status(404).json({ success: false, message: 'User not found. Please request OTP first.' });

    if (user.otp !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });
    if (new Date() > user.otpExpiry) return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });

    // Mark verified, clear OTP
    user.otpVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    if (name && user.name === 'New User') user.name = name;
    if (fcmToken) user.fcmToken = fcmToken;
    await user.save();

    const token = generateToken(user._id);
    const isNew = user.reportCount === 0 && !user.location.name;

    res.json({
      success: true,
      message: isNew ? 'Welcome to UrbanVoice!' : 'Welcome back!',
      token,
      isNewUser: isNew,
      user: {
        id:       user._id,
        name:     user.name,
        phone:    user.phone,
        email:    user.email,
        avatar:   user.avatar,
        bio:      user.bio,
        location: user.location,
        credits:  user.credits,
        badges:   user.badges,
        role:     user.role,
      },
    });
  } catch (err) { next(err); }
};

// ── GET CURRENT USER ─────────────────────────────────────────────────────
// GET /api/auth/me
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
};

// ── UPDATE PROFILE ────────────────────────────────────────────────────────
// PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'bio', 'email', 'username', 'location', 'fcmToken'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    if (req.file) updates.avatar = req.file.path; // Cloudinary URL

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Profile updated', user });
  } catch (err) { next(err); }
};

// ── GOOGLE AUTH (token exchange) ──────────────────────────────────────────
// POST /api/auth/google
exports.googleAuth = async (req, res, next) => {
  try {
    const { idToken, fcmToken } = req.body;
    const admin = require('firebase-admin');

    const decoded = await admin.auth().verifyIdToken(idToken);
    const { uid, email, name, picture, phone_number } = decoded;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name:   name || 'Google User',
        email,
        phone:  phone_number || `google_${uid}`,
        avatar: picture,
        otpVerified: true,
      });
    }
    if (fcmToken) { user.fcmToken = fcmToken; await user.save(); }

    const token = generateToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) { next(err); }
};
