// ============================================================
// controllers/budgetController.js - Budget Management
// ============================================================

const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// ── @route   GET /api/budgets ──────────────────────────────
// ── @desc    Get budgets for a given month ─────────────────
// ── @access  Private ───────────────────────────────────────
exports.getBudgets = async (req, res) => {
  try {
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7); // YYYY-MM

    const budgets = await Budget.find({ userId: req.user.id, month: currentMonth });

    // Calculate spending for each budget category this month
    const [year, mon] = currentMonth.split('-').map(Number);
    const startOfMonth = new Date(year, mon - 1, 1);
    const endOfMonth = new Date(year, mon, 0, 23, 59, 59);

    const spending = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } }
    ]);

    const spendingMap = {};
    spending.forEach(s => { spendingMap[s._id] = s.spent; });

    // Merge spending data with budgets
    const budgetsWithSpending = budgets.map(b => ({
      ...b.toObject(),
      spent: spendingMap[b.category] || 0,
      remaining: b.limit - (spendingMap[b.category] || 0),
      percentUsed: Math.round(((spendingMap[b.category] || 0) / b.limit) * 100),
      isExceeded: (spendingMap[b.category] || 0) > b.limit
    }));

    res.json({ success: true, budgets: budgetsWithSpending, month: currentMonth });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   POST /api/budgets ─────────────────────────────
// ── @desc    Create or update a budget ─────────────────────
// ── @access  Private ───────────────────────────────────────
exports.upsertBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    if (!category || !limit) {
      return res.status(400).json({ success: false, message: 'Category and limit are required' });
    }

    const targetMonth = month || new Date().toISOString().slice(0, 7);

    // Upsert: update if exists, create if not
    const budget = await Budget.findOneAndUpdate(
      { userId: req.user.id, category, month: targetMonth },
      { limit, alertSent: false },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({ success: true, budget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

// ── @route   DELETE /api/budgets/:id ───────────────────────
// ── @desc    Delete a budget ───────────────────────────────
// ── @access  Private ───────────────────────────────────────
exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    if (budget.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await budget.deleteOne();
    res.json({ success: true, message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
