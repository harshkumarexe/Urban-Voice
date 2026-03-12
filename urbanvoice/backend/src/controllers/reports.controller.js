const Report = require('../models/Report');
const User   = require('../models/User');
const { notifyStatusUpdate, notifyUpvote, notifyComment } = require('../services/notification.service');

// ── CREATE REPORT ─────────────────────────────────────────────────────────
// POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { category, priority, description, locationName, locationAddress, lat, lng } = req.body;
    const images = req.files?.map(f => f.path) || [];  // Cloudinary URLs

    const report = await Report.create({
      reporter:    req.user._id,
      category, priority, description,
      images,
      location: {
        name:    locationName,
        address: locationAddress || locationName,
        coords: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }
      },
    });

    // Update user stats & streak
    const user = req.user;
    user.reportCount += 1;
    user.credits     += 10;
    user.totalPoints += 10;
    user.updateStreak();
    user.checkAndAwardBadges();
    await user.save();

    // Populate for response
    await report.populate('reporter', 'name avatar username');

    // Notify area subscribers via Socket.IO
    req.io.to(locationName).emit('new_report', {
      id:          report._id,
      trackingId:  report.trackingId,
      category:    report.category,
      location:    report.location.name,
      description: report.description,
      status:      report.status,
      createdAt:   report.createdAt,
    });

    res.status(201).json({
      success:    true,
      message:    'Report submitted! +10 credits earned.',
      report,
      credits:    user.credits,
      newBadges:  user.badges.slice(-1),  // Return last badge if newly earned
    });
  } catch (err) { next(err); }
};

// ── GET ALL REPORTS (Feed) ────────────────────────────────────────────────
// GET /api/reports?page=1&limit=10&status=&category=&location=&lat=&lng=&radius=5
exports.getReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, category, location, lat, lng, radius = 5 } = req.query;
    const query = { isPublic: true };
    if (status)   query.status   = status;
    if (category) query.category = category;

    // Geo-search: nearby reports within `radius` km
    if (lat && lng) {
      query['location.coords'] = {
        $near: {
          $geometry:    { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000,  // metres
        }
      };
    } else if (location) {
      query['location.name'] = { $regex: location, $options: 'i' };
    }

    const total   = await Report.countDocuments(query);
    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('reporter', 'name avatar username')
      .populate('comments.user', 'name avatar');

    res.json({
      success: true,
      reports,
      pagination: { page: +page, limit: +limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (err) { next(err); }
};

// ── GET SINGLE REPORT ─────────────────────────────────────────────────────
// GET /api/reports/:id
exports.getReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'name avatar username location')
      .populate('comments.user', 'name avatar username')
      .populate('assignedTo', 'name');
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, report });
  } catch (err) { next(err); }
};

// ── GET BY TRACKING ID ────────────────────────────────────────────────────
// GET /api/reports/track/:trackingId
exports.getByTrackingId = async (req, res, next) => {
  try {
    const report = await Report.findOne({ trackingId: req.params.trackingId })
      .populate('reporter', 'name avatar');
    if (!report) return res.status(404).json({ success: false, message: 'Tracking ID not found' });
    res.json({ success: true, report });
  } catch (err) { next(err); }
};

// ── UPVOTE TOGGLE ─────────────────────────────────────────────────────────
// PUT /api/reports/:id/upvote
exports.toggleUpvote = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const userId = req.user._id;
    const idx = report.upvotes.indexOf(userId);
    let upvoted;

    if (idx === -1) {
      report.upvotes.push(userId);
      upvoted = true;
      // Notify reporter if someone else upvoted
      if (String(report.reporter) !== String(userId)) {
        notifyUpvote(report.reporter, report.description.slice(0, 40), userId, report._id, req.io);
      }
    } else {
      report.upvotes.splice(idx, 1);
      upvoted = false;
    }
    await report.save();

    res.json({ success: true, upvoted, upvoteCount: report.upvotes.length });
  } catch (err) { next(err); }
};

// ── ADD COMMENT ───────────────────────────────────────────────────────────
// POST /api/reports/:id/comments
exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ success: false, message: 'Comment text required' });

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.comments.push({ user: req.user._id, text: text.trim() });
    await report.save();

    const savedComment = report.comments[report.comments.length - 1];
    await report.populate('comments.user', 'name avatar username');

    if (String(report.reporter) !== String(req.user._id)) {
      notifyComment(report.reporter, req.user.name, req.user._id, report._id, req.io);
    }

    res.status(201).json({
      success: true,
      comment: report.comments.id(savedComment._id)
    });
  } catch (err) { next(err); }
};

// ── UPDATE STATUS (authority/admin only) ──────────────────────────────────
// PUT /api/reports/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, note, workOrderNumber } = req.body;
    const validStatuses = ['Verified', 'In Progress', 'Resolved', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.status = status;
    report.timeline.push({ status, note: note || '', updatedBy: req.user._id });
    if (workOrderNumber) report.workOrderNumber = workOrderNumber;

    // Award credits to reporter on resolution
    if (status === 'Resolved') {
      await User.findByIdAndUpdate(report.reporter, {
        $inc: { credits: 5, totalPoints: 5, resolvedCount: 1 }
      });
    }

    await report.save();
    notifyStatusUpdate(report.reporter, report.trackingId, status, report._id, req.io);

    res.json({ success: true, message: `Status updated to ${status}`, report });
  } catch (err) { next(err); }
};

// ── RATE RESOLUTION ───────────────────────────────────────────────────────
// POST /api/reports/:id/rate
exports.rateReport = async (req, res, next) => {
  try {
    const { rating, feedback } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be 1–5' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (String(report.reporter) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the reporter can rate' });
    }

    report.rating   = rating;
    report.feedback = feedback || '';
    await report.save();

    // Bonus credits for rating
    await User.findByIdAndUpdate(req.user._id, { $inc: { credits: 5, totalPoints: 5 } });

    res.json({ success: true, message: 'Rating submitted! +5 credits', rating: report.rating });
  } catch (err) { next(err); }
};

// ── SAVE/UNSAVE REPORT ────────────────────────────────────────────────────
// PUT /api/reports/:id/save
exports.toggleSave = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const idx = report.saves.indexOf(req.user._id);
    if (idx === -1) { report.saves.push(req.user._id); }
    else            { report.saves.splice(idx, 1); }
    await report.save();

    res.json({ success: true, saved: idx === -1, saveCount: report.saves.length });
  } catch (err) { next(err); }
};

// ── GET USER'S OWN REPORTS ────────────────────────────────────────────────
// GET /api/reports/my
exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) { next(err); }
};

// ── LEADERBOARD ───────────────────────────────────────────────────────────
// GET /api/reports/stats/leaderboard?city=Noida
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { city } = req.query;
    const query = city ? { 'location.city': { $regex: city, $options: 'i' } } : {};
    const users = await User.find(query)
      .sort({ credits: -1 })
      .limit(20)
      .select('name avatar username credits reportCount badges location');
    res.json({ success: true, leaderboard: users });
  } catch (err) { next(err); }
};
