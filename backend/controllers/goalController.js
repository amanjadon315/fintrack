// ============================================================
// controllers/goalController.js - Financial Goals
// ============================================================

const Goal = require('../models/Goal');

exports.getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, goals });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.createGoal = async (req, res) => {
  try {
    const { title, description, targetAmount, savedAmount, targetDate, category, color, icon } = req.body;

    if (!title || !targetAmount || !targetDate) {
      return res.status(400).json({ success: false, message: 'Title, target amount, and target date are required' });
    }

    const goal = await Goal.create({
      userId: req.user.id,
      title, description, targetAmount, savedAmount, targetDate, category, color, icon
    });

    res.status(201).json({ success: true, goal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    let goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    if (goal.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    goal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, goal });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    if (goal.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await goal.deleteOne();
    res.json({ success: true, message: 'Goal deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
