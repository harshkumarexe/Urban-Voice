const mongoose = require('mongoose');

// ── NOTIFICATION ──────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['status_update', 'badge_earned', 'new_follower', 'upvote', 'comment', 'sos_alert', 'reward_redeemed'],
    required: true
  },
  title:   { type: String, required: true },
  body:    { type: String, required: true },
  icon:    { type: String, default: '🔔' },
  data:    { type: mongoose.Schema.Types.Mixed, default: {} },  // extra payload
  isRead:  { type: Boolean, default: false },
  report:  { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
  actor:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

// ── REDEMPTION ────────────────────────────────────────────────────────────
const redemptionSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rewardName:   { type: String, required: true },
  rewardIcon:   { type: String, default: '🎁' },
  creditsSpent: { type: Number, required: true },
  couponCode:   { type: String, default: () => 'UV' + Math.random().toString(36).substring(2,8).toUpperCase() },
  expiresAt:    { type: Date, default: () => new Date(Date.now() + 30*24*60*60*1000) }, // 30 days
  isUsed:       { type: Boolean, default: false },
  usedAt:       { type: Date, default: null },
}, { timestamps: true });

redemptionSchema.index({ user: 1 });

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  Redemption:   mongoose.model('Redemption', redemptionSchema),
};
