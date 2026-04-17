// ============================================================
// pages/Analytics.js - Financial Analytics & Reports
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { analyticsService, transactionService } from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ec4899','#3b82f6','#8b5cf6','#ef4444','#14b8a6','#f97316','#06b6d4'];
const formatCurrency = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem', boxShadow: 'var(--shadow-lg)' }}>
      <p style={{ fontWeight: 700, marginBottom: 6, fontFamily: 'var(--font-display)' }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color || p.fill }}>{p.name}: {formatCurrency(p.value)}</p>)}
    </div>
  );
};

const Analytics = () => {
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [insights, setInsights] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [monthly, category, insightsRes, summaryRes] = await Promise.all([
          analyticsService.getMonthlyTrend(),
          analyticsService.getCategoryBreakdown({ month: selectedMonth }),
          analyticsService.getInsights(),
          transactionService.getSummary({ month: selectedMonth.split('-')[1], year: selectedMonth.split('-')[0] })
        ]);

        const rawMonthly = monthly.data.data.map(d => ({
          ...d,
          name: monthNames[parseInt(d.month.split('-')[1]) - 1] + ' ' + d.month.split('-')[0].slice(2),
          savings: (d.income || 0) - (d.expense || 0)
        }));

        setMonthlyData(rawMonthly);
        setCategoryData(category.data.data);
        setInsights(insightsRes.data.insights);
        setSummary(summaryRes.data);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedMonth]);

  const pieData = categoryData.map((c, i) => ({ name: c._id, value: c.total, fill: COLORS[i % COLORS.length] }));
  const totalExpense = categoryData.reduce((sum, c) => sum + c.total, 0);

  const exportPDF = () => {
    toast.success('PDF export feature — integrate jsPDF with your transaction data');
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;

  return (
    <div className="analytics-page">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h2 className="page-h2">Analytics & Reports</h2>
          <p className="page-desc">Deep dive into your financial patterns</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="form-control" style={{ width: 'auto' }} />
          <button onClick={exportPDF} className="btn btn-secondary btn-sm">⬇ Export PDF</button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="analytics-summary">
          {[
            { label: 'Total Income', value: formatCurrency(summary.summary?.totalIncome || 0), color: 'var(--accent-success)', bg: 'var(--accent-success-light)' },
            { label: 'Total Expenses', value: formatCurrency(summary.summary?.totalExpense || 0), color: 'var(--accent-danger)', bg: 'var(--accent-danger-light)' },
            { label: 'Net Savings', value: formatCurrency(summary.balance || 0), color: 'var(--accent-primary)', bg: 'var(--accent-primary-light)' },
            { label: 'Savings Rate', value: summary.summary?.totalIncome > 0 ? `${Math.round((summary.balance / summary.summary.totalIncome) * 100)}%` : '—', color: 'var(--accent-warning)', bg: 'var(--accent-warning-light)' },
          ].map(s => (
            <div key={s.label} className="card summary-stat">
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="charts-row">
        <div className="card chart-card">
          <h3 className="chart-title">Income vs Expense Trend</h3>
          <p className="chart-sub">Last 6 months comparison</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '0.8rem' }} />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[5,5,0,0]} />
              <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Savings Trend</h3>
          <p className="chart-sub">Net savings per month</p>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '0.8rem' }} />
              <Line type="monotone" dataKey="savings" name="Savings" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-row charts-row-2">
        {/* Pie Chart */}
        <div className="card chart-card">
          <h3 className="chart-title">Expense by Category</h3>
          <p className="chart-sub">{selectedMonth}</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip formatter={v => formatCurrency(v)} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '0.78rem' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No expense data</div>
          )}
        </div>

        {/* Category Breakdown Table */}
        <div className="card chart-card">
          <h3 className="chart-title">Category Breakdown</h3>
          <p className="chart-sub">Detailed spending by category</p>
          <div className="category-table">
            {categoryData.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No expenses recorded</p>
            ) : categoryData.map((c, i) => {
              const pct = totalExpense > 0 ? Math.round((c.total / totalExpense) * 100) : 0;
              return (
                <div key={c._id} className="cat-row">
                  <div className="cat-dot" style={{ background: COLORS[i % COLORS.length] }} />
                  <div className="cat-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c._id}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem' }}>{formatCurrency(c.total)}</span>
                    </div>
                    <div className="cat-bar-bg">
                      <div className="cat-bar-fill" style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                    </div>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>{pct}% of total · {c.count} transactions</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="card insights-section">
          <h3 className="chart-title">💡 Smart Insights</h3>
          <p className="chart-sub">AI-powered analysis of your spending patterns</p>
          <div className="insights-grid">
            {insights.map((ins, i) => (
              <div key={i} className={`insight-card insight-${ins.type}`}>
                <div className="insight-icon">
                  {ins.type === 'warning' ? '⚠' : ins.type === 'positive' ? '✓' : 'ℹ'}
                </div>
                <p>{ins.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .analytics-page { display: flex; flex-direction: column; gap: 20px; }
        .analytics-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .page-h2 { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; }
        .page-desc { font-size: 0.82rem; color: var(--text-muted); margin-top: 4px; }
        .analytics-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .summary-stat { padding: 18px 20px; }
        .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .charts-row-2 { grid-template-columns: 1fr 1.2fr; }
        .chart-card { padding: 20px 24px; }
        .chart-title { font-family: var(--font-display); font-size: 0.95rem; font-weight: 700; margin-bottom: 4px; }
        .chart-sub { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 16px; }
        .category-table { display: flex; flex-direction: column; gap: 14px; max-height: 240px; overflow-y: auto; }
        .cat-row { display: flex; align-items: flex-start; gap: 12px; }
        .cat-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 5px; }
        .cat-info { flex: 1; }
        .cat-bar-bg { height: 5px; background: var(--bg-tertiary); border-radius: var(--radius-full); overflow: hidden; }
        .cat-bar-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.6s ease; }
        .insights-section { padding: 20px 24px; }
        .insights-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 14px; }
        .insight-card { display: flex; align-items: flex-start; gap: 10px; padding: 14px 16px; border-radius: var(--radius-md); font-size: 0.84rem; line-height: 1.5; }
        .insight-warning { background: var(--accent-warning-light); color: var(--accent-warning); }
        .insight-positive { background: var(--accent-success-light); color: var(--accent-success); }
        .insight-info { background: var(--accent-info-light); color: var(--accent-info); }
        .insight-icon { font-size: 1rem; flex-shrink: 0; margin-top: 1px; }

        @media (max-width: 1000px) {
          .analytics-summary { grid-template-columns: repeat(2, 1fr); }
          .charts-row, .charts-row-2 { grid-template-columns: 1fr; }
          .insights-grid { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 640px) {
          .analytics-summary { grid-template-columns: 1fr 1fr; }
          .insights-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
