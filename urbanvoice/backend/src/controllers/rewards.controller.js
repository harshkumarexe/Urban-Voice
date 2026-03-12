const User = require('../models/User');
const { Redemption } = require('../models/Notification');

const REWARDS = [
  { id: 'metro',       name: 'Metro Ticket',          icon: '🚇', cost: 30,  description: '1-day Metro pass for Delhi/Noida Metro' },
  { id: 'bus',         name: 'Bus Pass',               icon: '🚌', cost: 25,  description: '1-day city bus pass' },
  { id: 'railway',     name: 'Railway Pass',           icon: '🚆', cost: 50,  description: 'Local train pass valid 3 days' },
  { id: 'electricity', name: 'Electricity Discount',   icon: '⚡', cost: 40,  description: '5% discount on next electricity bill' },
  { id: 'water',       name: 'Water Bill Discount',    icon: '💧', cost: 35,  description: '₹50 off on next water bill' },
  { id: 'health',      name: 'Health Check-up',        icon: '🏥', cost: 60,  description: 'Free basic health check at govt hospital' },
  { id: 'library',     name: 'Library Access',         icon: '📚', cost: 20,  description: '1-month free library membership' },
  { id: 'wifi',        name: 'Free WiFi',              icon: '📶', cost: 15,  description: '5GB free WiFi on city hotspots' },
];

// GET /api/rewards
exports.getRewards = async (req, res) => {
  const user = await User.findById(req.user._id).select('credits');
  res.json({ success: true, rewards: REWARDS, credits: user.credits });
};

// POST /api/rewards/redeem
exports.redeemReward = async (req, res, next) => {
  try {
    const { rewardId } = req.body;
    const reward = REWARDS.find(r => r.id === rewardId);
    if (!reward) return res.status(404).json({ success: false, message: 'Reward not found' });

    const user = await User.findById(req.user._id);
    if (user.credits < reward.cost) {
      return res.status(400).json({ success: false, message: `Not enough credits. Need ${reward.cost}, have ${user.credits}.` });
    }

    user.credits -= reward.cost;
    await user.save();

    const redemption = await Redemption.create({
      user:         user._id,
      rewardName:   reward.name,
      rewardIcon:   reward.icon,
      creditsSpent: reward.cost,
    });

    res.json({
      success:    true,
      message:    `${reward.name} redeemed successfully!`,
      couponCode: redemption.couponCode,
      expiresAt:  redemption.expiresAt,
      credits:    user.credits,
    });
  } catch (err) { next(err); }
};

// GET /api/rewards/history
exports.getRedemptionHistory = async (req, res, next) => {
  try {
    const history = await Redemption.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (err) { next(err); }
};
