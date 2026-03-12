const User = require('../models/User');
const Report = require('../models/Report');
const { notifyNewFollower } = require('../services/notification.service');

// GET /api/users/:id
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-otp -otpExpiry -fcmToken')
      .populate('followers', 'name avatar username')
      .populate('following', 'name avatar username');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const reports = await Report.find({ reporter: user._id }).sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, user, reports });
  } catch (err) { next(err); }
};

// PUT /api/users/:id/follow
exports.toggleFollow = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (targetId === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot follow yourself' });
    }

    const [me, target] = await Promise.all([
      User.findById(req.user._id),
      User.findById(targetId)
    ]);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    const alreadyFollowing = me.following.includes(targetId);
    if (alreadyFollowing) {
      me.following.pull(targetId);
      target.followers.pull(req.user._id);
    } else {
      me.following.push(targetId);
      target.followers.push(req.user._id);
      notifyNewFollower(targetId, req.user.name, req.user._id, req.io);
    }
    await Promise.all([me.save(), target.save()]);

    res.json({
      success:        true,
      following:      !alreadyFollowing,
      followerCount:  target.followers.length,
    });
  } catch (err) { next(err); }
};

// GET /api/users/search?q=rahul
exports.searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, users: [] });
    const users = await User.find({
      $or: [
        { name:     { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } },
      ],
      isActive: true
    }).select('name username avatar location credits badges').limit(20);
    res.json({ success: true, users });
  } catch (err) { next(err); }
};

// GET /api/users/leaderboard?city=Noida
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { city, limit = 20 } = req.query;
    const query = city ? { 'location.city': { $regex: city, $options: 'i' } } : {};
    const users = await User.find(query)
      .sort({ credits: -1 })
      .limit(+limit)
      .select('name avatar username credits reportCount badges location streakDays');
    res.json({ success: true, leaderboard: users });
  } catch (err) { next(err); }
};
