// ============================================================
// backend/seed.js - Sample Data Seeder
// Run: node seed.js
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fintrack';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing seed data
    await User.deleteMany({ email: 'demo@fintrack.com' });
    console.log('🧹 Cleared existing demo data');

    // ── Create Demo User ──────────────────────────────────────
    const user = await User.create({
      name: 'Ravi Kumar',
      email: 'demo@fintrack.com',
      password: 'demo123',
      currency: 'INR',
      darkMode: false
    });
    console.log(`👤 Demo user created: ${user.email}`);

    const uid = user._id;
    const now = new Date();

    // ── Helper to get date N months ago ──────────────────────
    const monthsAgo = (n, day = 15) => {
      const d = new Date(now.getFullYear(), now.getMonth() - n, day);
      return d;
    };

    // ── Transactions (6 months of data) ──────────────────────
    const transactions = [
      // ----- Current Month -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(0, 1),  note: 'Monthly salary',           paymentMethod: 'Net Banking' },
      { userId: uid, type: 'income',  amount: 15000, category: 'Freelance',     date: monthsAgo(0, 5),  note: 'Website project',          paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(0, 2),  note: 'Monthly rent',             paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 4500,  category: 'Food',          date: monthsAgo(0, 3),  note: 'Groceries',                paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 2200,  category: 'Food',          date: monthsAgo(0, 7),  note: 'Swiggy orders',            paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 1800,  category: 'Transport',     date: monthsAgo(0, 8),  note: 'Uber/Ola rides',           paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 3200,  category: 'Shopping',      date: monthsAgo(0, 10), note: 'Clothes',                  paymentMethod: 'Credit Card' },
      { userId: uid, type: 'expense', amount: 999,   category: 'Subscription',  date: monthsAgo(0, 1),  note: 'Netflix subscription',     paymentMethod: 'Credit Card', isRecurring: true, recurringFrequency: 'monthly' },
      { userId: uid, type: 'expense', amount: 599,   category: 'Subscription',  date: monthsAgo(0, 1),  note: 'Spotify Premium',          paymentMethod: 'Credit Card', isRecurring: true, recurringFrequency: 'monthly' },
      { userId: uid, type: 'expense', amount: 1200,  category: 'Utilities',     date: monthsAgo(0, 5),  note: 'Electricity bill',         paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 800,   category: 'Utilities',     date: monthsAgo(0, 6),  note: 'Internet bill',            paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 2500,  category: 'Healthcare',    date: monthsAgo(0, 12), note: 'Doctor consultation',      paymentMethod: 'Cash' },

      // ----- Last Month -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(1, 1),  note: 'Monthly salary',           paymentMethod: 'Net Banking' },
      { userId: uid, type: 'income',  amount: 8000,  category: 'Freelance',     date: monthsAgo(1, 15), note: 'Logo design',              paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(1, 2),  note: 'Monthly rent',             paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 6200,  category: 'Food',          date: monthsAgo(1, 5),  note: 'Groceries + dining',       paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 2400,  category: 'Transport',     date: monthsAgo(1, 8),  note: 'Monthly commute',          paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 12000, category: 'Shopping',      date: monthsAgo(1, 20), note: 'Festival shopping',        paymentMethod: 'Credit Card' },
      { userId: uid, type: 'expense', amount: 999,   category: 'Subscription',  date: monthsAgo(1, 1),  paymentMethod: 'Credit Card' },
      { userId: uid, type: 'expense', amount: 1800,  category: 'Entertainment', date: monthsAgo(1, 18), note: 'Movies + events',          paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 5000,  category: 'Travel',        date: monthsAgo(1, 22), note: 'Weekend trip',             paymentMethod: 'Debit Card' },

      // ----- 2 Months Ago -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(2, 1),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'income',  amount: 20000, category: 'Freelance',     date: monthsAgo(2, 10), note: 'App development',          paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(2, 2),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 5400,  category: 'Food',          date: monthsAgo(2, 10), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 1600,  category: 'Transport',     date: monthsAgo(2, 12), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 4200,  category: 'Education',     date: monthsAgo(2, 5),  note: 'Online course - Udemy',     paymentMethod: 'Debit Card' },
      { userId: uid, type: 'expense', amount: 3500,  category: 'Healthcare',    date: monthsAgo(2, 14), note: 'Annual checkup',           paymentMethod: 'Cash' },

      // ----- 3 Months Ago -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(3, 1),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'income',  amount: 5000,  category: 'Investment',    date: monthsAgo(3, 25), note: 'Mutual fund dividend',      paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(3, 2),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 5000,  category: 'Food',          date: monthsAgo(3, 10), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 2000,  category: 'Transport',     date: monthsAgo(3, 12), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 8000,  category: 'Shopping',      date: monthsAgo(3, 15), note: 'Electronics',              paymentMethod: 'Credit Card' },
      { userId: uid, type: 'expense', amount: 15000, category: 'Travel',        date: monthsAgo(3, 20), note: 'Goa trip',                 paymentMethod: 'Debit Card' },

      // ----- 4 Months Ago -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(4, 1),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(4, 2),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 4800,  category: 'Food',          date: monthsAgo(4, 10), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 1500,  category: 'Transport',     date: monthsAgo(4, 12), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 2800,  category: 'Utilities',     date: monthsAgo(4, 8),  note: 'Electric + water + net',  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 1200,  category: 'Entertainment', date: monthsAgo(4, 18), paymentMethod: 'UPI' },

      // ----- 5 Months Ago -----
      { userId: uid, type: 'income',  amount: 75000, category: 'Salary',        date: monthsAgo(5, 1),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'income',  amount: 12000, category: 'Freelance',     date: monthsAgo(5, 20), note: 'SEO consulting',           paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 18000, category: 'Rent',          date: monthsAgo(5, 2),  paymentMethod: 'Net Banking' },
      { userId: uid, type: 'expense', amount: 5200,  category: 'Food',          date: monthsAgo(5, 10), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 1900,  category: 'Transport',     date: monthsAgo(5, 12), paymentMethod: 'UPI' },
      { userId: uid, type: 'expense', amount: 6000,  category: 'Insurance',     date: monthsAgo(5, 5),  note: 'Health insurance premium', paymentMethod: 'Net Banking' },
    ];

    await Transaction.insertMany(transactions);
    console.log(`📊 ${transactions.length} transactions inserted`);

    // ── Budgets (current month) ───────────────────────────────
    const currentMonth = now.toISOString().slice(0, 7);
    const budgets = [
      { userId: uid, category: 'Food',          limit: 8000,  month: currentMonth },
      { userId: uid, category: 'Transport',     limit: 3000,  month: currentMonth },
      { userId: uid, category: 'Shopping',      limit: 5000,  month: currentMonth },
      { userId: uid, category: 'Entertainment', limit: 2000,  month: currentMonth },
      { userId: uid, category: 'Subscription',  limit: 2000,  month: currentMonth },
      { userId: uid, category: 'Utilities',     limit: 3000,  month: currentMonth },
    ];

    await Budget.insertMany(budgets);
    console.log(`💰 ${budgets.length} budgets created`);

    // ── Goals ─────────────────────────────────────────────────
    const goals = [
      {
        userId: uid, title: 'Buy MacBook Pro',
        description: 'Save for a new MacBook Pro M3',
        targetAmount: 150000, savedAmount: 45000,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 8, 1),
        category: 'Electronics', color: '#6366f1', icon: '💻', status: 'active'
      },
      {
        userId: uid, title: 'Emergency Fund',
        description: '6 months of expenses as emergency buffer',
        targetAmount: 200000, savedAmount: 120000,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 4, 1),
        category: 'Emergency Fund', color: '#10b981', icon: '🛡', status: 'active'
      },
      {
        userId: uid, title: 'Europe Trip',
        description: 'Dream vacation — Paris, Amsterdam, Rome',
        targetAmount: 250000, savedAmount: 60000,
        targetDate: new Date(now.getFullYear() + 1, 5, 1),
        category: 'Travel', color: '#f59e0b', icon: '✈', status: 'active'
      },
      {
        userId: uid, title: 'New Bike',
        description: 'Honda CB300R',
        targetAmount: 300000, savedAmount: 300000,
        targetDate: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        category: 'Vehicle', color: '#ec4899', icon: '🏍', status: 'completed'
      },
    ];

    await Goal.insertMany(goals);
    console.log(`🎯 ${goals.length} goals created`);

    console.log('\n🎉 Seeding complete!');
    console.log('─────────────────────────────────');
    console.log('Demo login credentials:');
    console.log('  Email:    demo@fintrack.com');
    console.log('  Password: demo123');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
