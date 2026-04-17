// ============================================================
// pages/Dashboard.js - Main Dashboard
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { transactionService, analyticsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#14b8a6'];

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const StatCard = ({ label, value, sub, gradient, icon }) => (
  <div className={`stat-card ${gradient}`}>
    <div className="stat-content">
      <p className="stat-label">{label}</p>
      <h3 className="stat-value">{value}</h3>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
    <div className="stat-icon">{icon}</div>
    <style>{`
      .stat-card {
        padding: 20px 24px; border-radius: var(--radius-lg);
        display: flex; align-items: center; justify-content: space-between;
        color: white; position: relative; overflow: hidden;
      }
      .stat-card::after {
        content: ''; position: absolute; right: -20px; top: -20px;
        width: 100px; height: 100px; border-radius: 50%;
        background: rgba(255,255,255,0.08);
      }
      .stat-label { font-size: 0.8rem; opacity: 0.85; font-weight: 500; letter-spacing: 0.02em; margin-bottom: 6px; }
      .stat-value { font-size: 1.6rem; font-weight: 700; font-family: var(--font-display); }
      .stat-sub { font-size: 0.75rem; opacity: 0.75; margin-top: 4px; }
      .stat-icon { font-size: 2rem; opacity: 0.4; flex-shrink: 0; }
    `}</style>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, count: 0 });
  const [balance, setBalance] = useState(0);
  const [recentTx, setRecentTx] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [summaryRes, txRes, monthlyRes, categoryRes, insightsRes] = await Promise.all([
          transactionService.getSummary(),
          transactionService.getAll({ limit: 5, sortBy: 'date', order: 'desc' }),
          analyticsService.getMonthlyTrend(),
          analyticsService.getCategoryBreakdown(),
          analyticsService.getInsights(),
        ]);

        setSummary(summaryRes.data.summary);
        setBalance(summaryRes.data.balance);
        setRecentTx(txRes.data.transactions);
        setMonthlyData(monthlyRes.data.data);
        setCategoryData(categoryRes.data.data);
        setInsights(insightsRes.data.insights);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const chartData = monthlyData.map(d => ({
    ...d,
    name: monthLabels[parseInt(d.month.split('-')[1]) - 1]
  }));

  const pieData = categoryData.slice(0, 6).map((c, i) => ({
    name: c._id, value: c.total, fill: COLORS[i % COLORS.length]
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem' }}>
          <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
          {payload.map(p => (
            <p key={p.name} style={{ color: p.color }}>
              {p.name}: {formatCurrency(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="dashboard">
      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard label="Total Income" value={formatCurrency(summary.totalIncome)} sub="This month" gradient="stat-income" icon="↑" />
        <StatCard label="Total Expenses" value={formatCurrency(summary.totalExpense)} sub="This month" gradient="stat-expense" icon="↓" />
        <StatCard label="Net Balance" value={formatCurrency(balance)} sub={balance >= 0 ? 'In surplus' : 'In deficit'} gradient="stat-balance" icon="⊕" />
        <StatCard label="Transactions" value={summary.count || 0} sub="This month" gradient="stat-savings" icon="≡" />
      </div>

      {/* Insights Banner */}
      {insights.length > 0 && (
        <div className="insights-banner">
          <h3 className="section-title">💡 Smart Insights</h3>
          <div className="insights-list">
            {insights.slice(0, 3).map((insight, i) => (
              <div key={i} className={`insight-item insight-${insight.type}`}>
                <span className="insight-dot" />
                <p>{insight.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Income vs Expense Bar Chart */}
        <div className="card chart-card">
          <h3 className="card-title">Income vs Expense</h3>
          <p className="card-subtitle">Last 6 months</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[4,4,0,0]} />
              <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart */}
        <div className="card chart-card">
          <h3 className="card-title">Spending Trend</h3>
          <p className="card-subtitle">Monthly expenses over time</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <defs>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#6366f1" fill="url(#expGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card chart-card">
          <h3 className="card-title">Category Breakdown</h3>
          <p className="card-subtitle">Expenses by category this month</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '0.78rem' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No expense data this month
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Transactions</h3>
            <p className="card-subtitle">Your latest financial activity</p>
          </div>
          <Link to="/transactions" className="btn btn-secondary btn-sm">View All</Link>
        </div>

        {recentTx.length > 0 ? (
          <div className="tx-list">
            {recentTx.map(tx => (
              <div key={tx._id} className="tx-row">
                <div className="tx-icon" style={{ background: tx.type === 'income' ? 'var(--accent-success-light)' : 'var(--accent-danger-light)' }}>
                  {tx.type === 'income' ? '↑' : '↓'}
                </div>
                <div className="tx-info">
                  <p className="tx-category">{tx.category}</p>
                  <p className="tx-meta">{format(new Date(tx.date), 'dd MMM yyyy')} • {tx.paymentMethod}</p>
                </div>
                {tx.note && <p className="tx-note">{tx.note}</p>}
                <div className={`tx-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No transactions yet. <Link to="/transactions/add">Add your first transaction</Link></p>
          </div>
        )}
      </div>

      <style>{`
        .dashboard { display: flex; flex-direction: column; gap: 24px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .insights-banner { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 20px 24px; }
        .section-title { font-family: var(--font-display); font-size: 0.95rem; font-weight: 600; margin-bottom: 14px; }
        .insights-list { display: flex; flex-direction: column; gap: 10px; }
        .insight-item {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 10px 14px; border-radius: var(--radius-md);
          font-size: 0.85rem; line-height: 1.5;
        }
        .insight-warning { background: var(--accent-warning-light); color: var(--accent-warning); }
        .insight-positive { background: var(--accent-success-light); color: var(--accent-success); }
        .insight-info { background: var(--accent-info-light); color: var(--accent-info); }
        .insight-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; margin-top: 5px; flex-shrink: 0; }
        .charts-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .chart-card { padding: 20px 24px; }
        .card-header { display: flex; align-items: flex-start; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid var(--border-color); }
        .card-title { font-family: var(--font-display); font-size: 0.95rem; font-weight: 600; }
        .card-subtitle { font-size: 0.78rem; color: var(--text-muted); margin-top: 2px; }
        .tx-list { display: flex; flex-direction: column; }
        .tx-row {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 24px; border-bottom: 1px solid var(--border-color);
          transition: background 0.15s;
        }
        .tx-row:last-child { border-bottom: none; }
        .tx-row:hover { background: var(--bg-tertiary); }
        .tx-icon {
          width: 38px; height: 38px; border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; font-weight: 700; flex-shrink: 0;
        }
        .tx-info { flex: 1; min-width: 0; }
        .tx-category { font-weight: 600; font-size: 0.88rem; }
        .tx-meta { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
        .tx-note { font-size: 0.78rem; color: var(--text-secondary); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .tx-amount { font-family: var(--font-display); font-weight: 700; font-size: 0.95rem; white-space: nowrap; }
        .tx-amount.income { color: var(--accent-success); }
        .tx-amount.expense { color: var(--accent-danger); }
        .empty-state { padding: 2rem; text-align: center; color: var(--text-secondary); font-size: 0.88rem; }

        @media (max-width: 1100px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .charts-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .stats-grid { grid-template-columns: 1fr; }
          .charts-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
