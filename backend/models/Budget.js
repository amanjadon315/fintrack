// ============================================================
// models/Budget.js - Budget Mongoose Schema
// ============================================================

const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Food', 'Rent', 'Transport', 'Shopping', 'Healthcare', 'Education',
      'Entertainment', 'Utilities', 'Insurance', 'Travel', 'Subscription', 'Other Expense'
    ]
  },
  limit: {
    type: Number,
    required: [true, 'Budget limit is required'],
    min: [1, 'Budget limit must be at least 1']
  },
  // Month stored as YYYY-MM string (e.g., "2024-01")
  month: {
    type: String,
    required: [true, 'Month is required'],
    match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format']
  },
  alertSent: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure one budget per category per month per user
budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
