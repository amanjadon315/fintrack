// ============================================================
// controllers/analyticsController.js - Financial Analytics
// ============================================================

const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// ── @route   GET /api/analytics/monthly ────────────────────
// ── @desc    Monthly income vs expense for last 6 months ───
exports.getMonthlyTrend = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const data = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          date: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Reshape data for charting
    const monthMap = {};
    data.forEach(d => {
      const key = `${d._id.year}-${String(d._id.month).padStart(2, '0')}`;
      if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expense: 0 };
      monthMap[key][d._id.type] = d.total;
    });

    const result = Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   GET /api/analytics/category ───────────────────
// ── @desc    Category-wise spending breakdown ───────────────
exports.getCategoryBreakdown = async (req, res) => {
  try {
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const [year, mon] = currentMonth.split('-').map(Number);

    const data = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          type: 'expense',
          date: {
            $gte: new Date(year, mon - 1, 1),
            $lte: new Date(year, mon, 0, 23, 59, 59)
          }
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

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   GET /api/analytics/daily ──────────────────────
// ── @desc    Daily spending for current month ──────────────
exports.getDailySpending = async (req, res) => {
  try {
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const [year, mon] = currentMonth.split('-').map(Number);

    const data = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          date: {
            $gte: new Date(year, mon - 1, 1),
            $lte: new Date(year, mon, 0, 23, 59, 59)
          }
        }
      },
      {
        $group: {
          _id: {
            day: { $dayOfMonth: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.day': 1 } }
    ]);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── @route   GET /api/analytics/insights ───────────────────
// ── @desc    Smart financial insights ──────────────────────
exports.getInsights = async (req, res) => {
  try {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const userId = new mongoose.Types.ObjectId(req.user.id);

    // This month vs last month by category
    const [thisMonth, lastMonth] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId, type: 'expense', date: { $gte: thisMonthStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { userId, type: 'expense', date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } }
      ])
    ]);

    const thisMonthMap = {};
    thisMonth.forEach(t => { thisMonthMap[t._id] = t.total; });

    const lastMonthMap = {};
    lastMonth.forEach(t => { lastMonthMap[t._id] = t.total; });

    const insights = [];

    // Compare spending by category
    Object.keys(thisMonthMap).forEach(cat => {
      const current = thisMonthMap[cat];
      const previous = lastMonthMap[cat] || 0;

      if (previous > 0) {
        const change = ((current - previous) / previous) * 100;
        if (Math.abs(change) >= 20) {
          insights.push({
            type: change > 0 ? 'warning' : 'positive',
            message: `You spent ${Math.abs(change.toFixed(0))}% ${change > 0 ? 'more' : 'less'} on ${cat} this month compared to last month.`,
            category: cat,
            change: change.toFixed(1)
          });
        }
      } else if (current > 0) {
        insights.push({
          type: 'info',
          message: `New spending detected in ${cat} this month: ₹${current.toLocaleString()}.`,
          category: cat
        });
      }
    });

    // Top spending category
    const topCategory = thisMonth.sort((a, b) => b.total - a.total)[0];
    if (topCategory) {
      insights.push({
        type: 'info',
        message: `Your highest spending category this month is ${topCategory._id} (₹${topCategory.total.toLocaleString()}).`,
        category: topCategory._id
      });
    }

    res.json({ success: true, insights });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
