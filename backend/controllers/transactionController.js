// ============================================================
// controllers/transactionController.js - Transaction CRUD
// ============================================================

const Transaction = require('../models/Transaction');

// ── @route   GET /api/transactions ─────────────────────────
// ── @desc    Get all transactions for logged-in user ───────
// ── @access  Private ───────────────────────────────────────
exports.getTransactions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      category,
      startDate,
      endDate,
      sortBy = 'date',
      order = 'desc'
    } = req.query;

    // Build query filters
    const query = { userId: req.user.id };
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;
    const sortOrder = order === 'desc' ? -1 : 1;

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit)),
      Transaction.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: transactions.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      transactions
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   POST /api/transactions ────────────────────────
// ── @desc    Create a new transaction ──────────────────────
// ── @access  Private ───────────────────────────────────────
exports.createTransaction = async (req, res) => {
  try {
    const { type, amount, category, date, note, paymentMethod, isRecurring, recurringFrequency, recurringEndDate, tags } = req.body;

    if (!type || !amount || !category) {
      return res.status(400).json({ success: false, message: 'Please provide type, amount, and category' });
    }

    const transaction = await Transaction.create({
      userId: req.user.id,
      type,
      amount,
      category,
      date: date || new Date(),
      note,
      paymentMethod,
      isRecurring,
      recurringFrequency,
      recurringEndDate,
      tags
    });

    res.status(201).json({ success: true, transaction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

// ── @route   PUT /api/transactions/:id ─────────────────────
// ── @desc    Update a transaction ──────────────────────────
// ── @access  Private ───────────────────────────────────────
exports.updateTransaction = async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Ensure user owns this transaction
    if (transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this transaction' });
    }

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({ success: true, transaction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   DELETE /api/transactions/:id ──────────────────
// ── @desc    Delete a transaction ──────────────────────────
// ── @access  Private ───────────────────────────────────────
exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this transaction' });
    }

    await transaction.deleteOne();
    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   GET /api/transactions/summary ─────────────────
// ── @desc    Get summary stats for dashboard ───────────────
// ── @access  Private ───────────────────────────────────────
exports.getSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const targetMonth = month ? parseInt(month) - 1 : now.getMonth();
    const targetYear = year ? parseInt(year) : now.getFullYear();

    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    const [summary] = await Transaction.aggregate([
      {
        $match: {
          userId: require('mongoose').Types.ObjectId(req.user.id),
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] }
          },
          totalExpense: {
            $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Category-wise breakdown
    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          userId: require('mongoose').Types.ObjectId(req.user.id),
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      success: true,
      summary: summary || { totalIncome: 0, totalExpense: 0, count: 0 },
      balance: summary ? summary.totalIncome - summary.totalExpense : 0,
      categoryBreakdown
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
