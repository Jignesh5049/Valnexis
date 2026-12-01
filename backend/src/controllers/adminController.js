const User = require('../models/User');
const Scan = require('../models/Scan');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const getSummary = asyncHandler(async (req, res) => {
  const [totalUsers, totalScans, failedScans, criticalFindings] = await Promise.all([
    User.countDocuments(),
    Scan.countDocuments(),
    Scan.countDocuments({ status: 'failed' }),
    Scan.countDocuments({ 'vulnerabilities.severity': 'Critical' })
  ]);

  const recentScans = await Scan.find().sort({ createdAt: -1 }).limit(20).populate('userId', 'email name');
  const users = await User.find().sort({ createdAt: -1 }).limit(8).select('name email role isActive lastLoginAt createdAt');
  const recentAlerts = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(8);

  res.json({
    summary: {
      totalUsers,
      totalScans,
      failedScans,
      criticalFindings
    },
    recentScans,
    users,
    recentAlerts
  });
});

const toggleUserActive = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id.toString()) {
    return res.status(400).json({ message: 'You cannot disable your own account' });
  }

  const user = await User.findById(req.params.id).select('name email role isActive lastLoginAt createdAt');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    }
  });
});

module.exports = {
  getSummary,
  toggleUserActive
};
