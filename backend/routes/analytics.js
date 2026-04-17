// routes/analytics.js
const express = require('express');
const router = express.Router();
const {
  getMonthlyTrend,
  getCategoryBreakdown,
  getDailySpending,
  getInsights
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/monthly', getMonthlyTrend);
router.get('/category', getCategoryBreakdown);
router.get('/daily', getDailySpending);
router.get('/insights', getInsights);

module.exports = router;
