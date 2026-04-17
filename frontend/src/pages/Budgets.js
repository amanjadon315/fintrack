// ============================================================
// pages/Budgets.js
// ============================================================

import React, { useState, useEffect } from 'react';
import { budgetService } from '../services/api';
import toast from 'react-hot-toast';

const EXPENSE_CATEGORIES = ['Food', 'Rent', 'Transport', 'Shopping', 'Healthcare', 'Education', 'Entertainment', 'Utilities', 'Insurance', 'Travel', 'Subscription', 'Other Expense'];

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const categoryIcons = {
  Food: '🍽', Rent: '🏠', Transport: '🚗', Shopping: '🛍',
  Healthcare: '⚕', Education: '📚', Entertainment: '🎬',
  Utilities: '💡', Insurance: '🛡', Travel: '✈', Subscription: '📱',
  'Other Expense': '💸'
};

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'Food', limit: '' });
  const [saving, setSaving] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await budgetService.getAll({ month });
      setBudgets(res.data.budgets);
    } catch {
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBudgets(); }, [month]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.limit || parseFloat(form.limit) <= 0) {
      toast.error('Please enter a valid limit');
      return;
    }
    setSaving(true);
    try {
      await budgetService.upsert({ ...form, limit: parseFloat(form.limit), month });
      toast.success('Budget saved!');
      setShowForm(false);
      setForm({ category: 'Food', limit: '' });
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await budgetService.delete(id);
      toast.success('Budget deleted');
      fetchBudgets();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const existingCategories = budgets.map(b => b.category);
  const availableCategories = EXPENSE_CATEGORIES.filter(c => !existingCategories.includes(c));

  return (
    <div className="budgets-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-h2">Budget Planner</h2>
          <p className="page-desc">Set limits and track your spending</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            type="month" value={month}
            onChange={e => setMonth(e.target.value)}
            className="form-control" style={{ width: 'auto' }}
          />
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary btn-sm"
            disabled={availableCategories.length === 0}
          >
            + Add Budget
          </button>
        </div>
      </div>

      {/* Add Budget Form */}
      {showForm && (
        <div className="card budget-form-card">
          <h3 style={{ marginBottom: 16, fontFamily: 'var(--font-display)', fontSize: '1rem' }}>Set New Budget</h3>
          <form onSubmit={handleSave} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, minWidth: 160 }}>
              <label className="form-label">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="form-control">
                {availableCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1, minWidth: 160 }}>
              <label className="form-label">Monthly Limit (₹)</label>
              <input
                type="number" value={form.limit}
                onChange={e => setForm({ ...form, limit: e.target.value })}
                className="form-control" placeholder="5000" min="1"
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Budget'}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Budget Cards */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : budgets.length === 0 ? (
        <div className="card empty-state" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
          <p style={{ fontWeight: 600, marginBottom: 8 }}>No budgets set for {month}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Set spending limits to stay on track</p>
        </div>
      ) : (
        <div className="budgets-grid">
          {budgets.map(b => {
            const pct = Math.min(b.percentUsed, 100);
            const isWarning = b.percentUsed >= 80 && !b.isExceeded;
            return (
              <div key={b._id} className={`budget-card card ${b.isExceeded ? 'exceeded' : ''}`}>
                <div className="budget-card-header">
                  <div className="budget-category">
                    <span className="budget-icon">{categoryIcons[b.category] || '💰'}</span>
                    <span className="budget-name">{b.category}</span>
                  </div>
                  <button onClick={() => handleDelete(b._id)} className="btn btn-danger btn-sm" style={{ padding: '4px 10px' }}>✕</button>
                </div>

                {b.isExceeded && (
                  <div className="budget-alert">⚠ Budget exceeded by {formatCurrency(Math.abs(b.remaining))}</div>
                )}
                {isWarning && (
                  <div className="budget-alert warning">⚠ {b.percentUsed}% of budget used</div>
                )}

                <div className="budget-progress-bar">
                  <div
                    className="budget-progress-fill"
                    style={{
                      width: `${pct}%`,
                      background: b.isExceeded ? 'var(--accent-danger)' : isWarning ? 'var(--accent-warning)' : 'var(--accent-primary)'
                    }}
                  />
                </div>

                <div className="budget-stats">
                  <div className="budget-stat">
                    <span className="budget-stat-label">Spent</span>
                    <span className="budget-stat-value spent">{formatCurrency(b.spent)}</span>
                  </div>
                  <div className="budget-stat center">
                    <span className="budget-pct">{b.percentUsed}%</span>
                  </div>
                  <div className="budget-stat">
                    <span className="budget-stat-label">Limit</span>
                    <span className="budget-stat-value">{formatCurrency(b.limit)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .budgets-page { display: flex; flex-direction: column; gap: 20px; }
        .page-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .page-h2 { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; }
        .page-desc { font-size: 0.82rem; color: var(--text-muted); margin-top: 4px; }
        .budget-form-card { padding: 20px 24px; }
        .budgets-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .budget-card { padding: 20px; display: flex; flex-direction: column; gap: 14px; transition: var(--transition); }
        .budget-card.exceeded { border-color: var(--accent-danger); }
        .budget-card-header { display: flex; align-items: center; justify-content: space-between; }
        .budget-category { display: flex; align-items: center; gap: 10px; }
        .budget-icon { font-size: 1.4rem; }
        .budget-name { font-family: var(--font-display); font-weight: 600; font-size: 0.95rem; }
        .budget-alert {
          padding: 8px 12px; border-radius: var(--radius-sm);
          font-size: 0.78rem; font-weight: 600;
          background: var(--accent-danger-light); color: var(--accent-danger);
        }
        .budget-alert.warning { background: var(--accent-warning-light); color: var(--accent-warning); }
        .budget-progress-bar { height: 8px; background: var(--bg-tertiary); border-radius: var(--radius-full); overflow: hidden; }
        .budget-progress-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.6s ease; }
        .budget-stats { display: flex; align-items: center; }
        .budget-stat { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .budget-stat.center { align-items: center; }
        .budget-stat:last-child { align-items: flex-end; }
        .budget-stat-label { font-size: 0.7rem; color: var(--text-muted); font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; }
        .budget-stat-value { font-family: var(--font-display); font-weight: 700; font-size: 0.92rem; }
        .budget-stat-value.spent { color: var(--accent-danger); }
        .budget-pct { font-family: var(--font-display); font-size: 1.2rem; font-weight: 800; color: var(--text-primary); }

        @media (max-width: 900px) { .budgets-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 580px) { .budgets-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default Budgets;
