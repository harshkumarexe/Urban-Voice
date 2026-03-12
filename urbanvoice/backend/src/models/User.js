const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, maxlength: 80 },
  phone:       { type: String, required: true, unique: true, trim: true },
  email:       { type: String, trim: true, lowercase: true, default: null },
  avatar:      { type: String, default: null },       // Cloudinary URL
  bio:         { type: String, maxlength: 200, default: '' },
  username:    { type: String, unique: true, sparse: true, trim: true },

  location: {
    name:    { type: String, default: '' },           // "Sector 62, Noida"
    city:    { type: String, default: '' },
    state:   { type: String, default: '' },
    coords: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    }
  },

  credits:         { type: Number, default: 0 },
  totalPoints:     { type: Number, default: 0 },
  reportCount:     { type: Number, default: 0 },
  resolvedCount:   { type: Number, default: 0 },
  streakDays:      { type: Number, default: 0 },
  lastReportDate:  { type: Date, default: null },

  badges:  [{ type: String }],   // e.g. ["City Helper", "Urban Guardian"]
  fcmToken: { type: String, default: null },  // Firebase Cloud Messaging token

  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  isVerified:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  isBanned:    { type: Boolean, default: false },
  role:        { type: String, enum: ['citizen', 'authority', 'admin'], default: 'citizen' },

  otp:           { type: String, select: false },
  otpExpiry:     { type: Date, select: false },
  otpVerified:   { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ── VIRTUALS ──────────────────────────────────────────────────────────────
userSchema.virtual('followerCount').get(function() { return this.followers.length; });
userSchema.virtual('followingCount').get(function() { return this.following.length; });

// ── STREAK LOGIC ──────────────────────────────────────────────────────────
userSchema.methods.updateStreak = function() {
  const today  = new Date();
  const last   = this.lastReportDate;
  if (!last) { this.streakDays = 1; }
  else {
    const diffDays = Math.floor((today - last) / (1000*60*60*24));
    if (diffDays === 1) this.streakDays += 1;       // consecutive day
    else if (diffDays > 1) this.streakDays = 1;     // streak broken
    // diffDays === 0 means same day, streak unchanged
  }
  this.lastReportDate = today;
};

// ── BADGE AWARD ───────────────────────────────────────────────────────────
userSchema.methods.checkAndAwardBadges = function() {
  const { reportCount, credits, streakDays, badges } = this;
  const add = (badge) => { if (!badges.includes(badge)) badges.push(badge); };

  if (reportCount >= 1)   add('🌱 First Reporter');
  if (reportCount >= 5)   add('🏅 City Helper');
  if (reportCount >= 20)  add('🛡️ Urban Guardian');
  if (reportCount >= 50)  add('👑 Community Leader');
  if (reportCount >= 100) add('⭐ Top Reporter');
  if (credits >= 500)     add('💎 Credits Master');
  if (streakDays >= 7)    add('🔥 Week Warrior');
  if (streakDays >= 30)   add('🚀 Month Champion');
};

// ── INDEX ─────────────────────────────────────────────────────────────────
userSchema.index({ phone: 1 });
userSchema.index({ 'location.city': 1 });
userSchema.index({ credits: -1 });          // leaderboard

module.exports = mongoose.model('User', userSchema);
