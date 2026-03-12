const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:    { type: String, required: true, maxlength: 500 },
  likes:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

const timelineSchema = new mongoose.Schema({
  status:   { type: String, required: true },
  note:     { type: String, default: '' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  timestamp: { type: Date, default: Date.now }
});

const reportSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    unique: true,
    default: () => 'UV-' + Math.floor(10000 + Math.random() * 90000)
  },

  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  category: {
    type: String,
    required: true,
    enum: ['Pothole', 'Garbage', 'Streetlight', 'Drainage', 'Water', 'Traffic', 'Safety', 'Park', 'Other']
  },

  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },

  title:       { type: String, trim: true, default: '' },
  description: { type: String, required: true, maxlength: 1000 },

  images: [{ type: String }],  // Cloudinary URLs

  location: {
    name:    { type: String, required: true },
    address: { type: String, default: '' },
    coords: {
      type:        { type: String, default: 'Point' },
      coordinates: { type: [Number], required: true }  // [lng, lat]
    }
  },

  status: {
    type: String,
    enum: ['Reported', 'Verified', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Reported'
  },

  timeline: [timelineSchema],

  upvotes:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
  saves:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  assignedTo:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  authorityNote:   { type: String, default: '' },
  workOrderNumber: { type: String, default: '' },

  rating:   { type: Number, min: 1, max: 5, default: null },
  feedback: { type: String, default: '' },

  isPublic: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ── VIRTUALS ─────────────────────────────────────────────────────────────
reportSchema.virtual('upvoteCount').get(function() { return this.upvotes.length; });
reportSchema.virtual('commentCount').get(function() { return this.comments.length; });

// ── PRE-SAVE: auto-set timeline ───────────────────────────────────────────
reportSchema.pre('save', function(next) {
  if (this.isNew) {
    this.timeline.push({
      status: 'Reported',
      note: 'Report submitted by citizen'
    });
  }
  next();
});

// ── GEOSPATIAL INDEX ──────────────────────────────────────────────────────
reportSchema.index({ 'location.coords': '2dsphere' });
reportSchema.index({ reporter: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ category: 1 });
reportSchema.index({ 'location.name': 1 });
reportSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
