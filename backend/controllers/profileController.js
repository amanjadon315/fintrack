// ============================================================
// controllers/profileController.js - User Profile Management
// ============================================================

const User = require('../models/User');

// ── @route   PUT /api/profile ──────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { name, currency, darkMode } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, currency, darkMode },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   PUT /api/profile/password ─────────────────────
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
