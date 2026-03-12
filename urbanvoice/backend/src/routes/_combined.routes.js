// ── users.routes.js ──────────────────────────────────────────────────────
const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const uc = require('../controllers/users.controller');

const ur = express.Router();
ur.get('/search',        protect, uc.searchUsers);
ur.get('/leaderboard',   uc.getLeaderboard);
ur.get('/:id',           protect, uc.getProfile);
ur.put('/:id/follow',    protect, uc.toggleFollow);

// ── rewards.routes.js ─────────────────────────────────────────────────────
const rc = require('../controllers/rewards.controller');
const rr = express.Router();
rr.get('/',           protect, rc.getRewards);
rr.post('/redeem',    protect, rc.redeemReward);
rr.get('/history',    protect, rc.getRedemptionHistory);

// ── feed.routes.js ────────────────────────────────────────────────────────
const Report = require('../models/Report');
const User   = require('../models/User');
const fr = express.Router();
fr.get('/', protect, async (req, res, next) => {
  try {
    const { tab = 'for-you', page = 1, limit = 10, lat, lng } = req.query;
    const user  = req.user;
    let reports;

    if (tab === 'following') {
      reports = await Report.find({ reporter: { $in: user.following }, isPublic: true })
        .sort({ createdAt: -1 }).skip((page-1)*limit).limit(+limit)
        .populate('reporter', 'name avatar username');

    } else if (tab === 'nearby' && lat && lng) {
      reports = await Report.find({
        'location.coords': {
          $near: { $geometry: { type:'Point', coordinates:[+lng,+lat] }, $maxDistance: 5000 }
        },
        isPublic: true
      }).limit(+limit).populate('reporter', 'name avatar username');

    } else if (tab === 'trending') {
      // sort by upvotes in last 7 days
      const since = new Date(Date.now() - 7*24*60*60*1000);
      reports = await Report.aggregate([
        { $match: { isPublic: true, createdAt: { $gte: since } } },
        { $addFields: { upvoteCount: { $size: '$upvotes' } } },
        { $sort: { upvoteCount: -1 } },
        { $limit: +limit }
      ]);
      await Report.populate(reports, { path: 'reporter', select: 'name avatar username' });

    } else {
      // for-you: recent by location
      const q = user.location?.name
        ? { 'location.name': { $regex: user.location.name.split(',')[0], $options:'i' }, isPublic: true }
        : { isPublic: true };
      reports = await Report.find(q).sort({ createdAt: -1 })
        .skip((page-1)*limit).limit(+limit)
        .populate('reporter', 'name avatar username');
    }
    res.json({ success: true, reports });
  } catch(err) { next(err); }
});

// ── notifications.routes.js ───────────────────────────────────────────────
const { Notification } = require('../models/Notification');
const nr = express.Router();
nr.get('/', protect, async (req, res, next) => {
  try {
    const notifs = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 }).limit(50)
      .populate('actor', 'name avatar');
    const unreadCount = notifs.filter(n => !n.isRead).length;
    res.json({ success: true, notifications: notifs, unreadCount });
  } catch(err) { next(err); }
});
nr.put('/:id/read', protect, async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true }
    );
    res.json({ success: true });
  } catch(err) { next(err); }
});
nr.put('/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch(err) { next(err); }
});

module.exports = { usersRouter: ur, rewardsRouter: rr, feedRouter: fr, notificationsRouter: nr };
