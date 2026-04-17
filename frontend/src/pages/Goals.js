// ============================================================
// pages/Goals.js - Financial Goals Tracker
// ============================================================

import React, { useState, useEffect } from 'react';
import { goalService } from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const GOAL_CATEGORIES = ['Emergency Fund', 'Travel', 'Electronics', 'Education', 'Vehicle', 'Home', 'Retirement', 'Investment', 'Other'];
const GOAL_ICONS = { 'Emergency Fund': '🛡', Travel: '✈', Electronics: '💻', Education: '📚', Vehicle: '🚗', Home: '🏠', Retirement: '🏦', Investment: '📈', Other: '🎯' };
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

const GoalCard = ({ goal, onUpdate, onDelete }) => {
  const [deposit, setDeposit] = useState('');
  const pct = Math.min(Math.round((goal.savedAmount / goal.targetAmount) * 100), 100);
  const remaining = goal.targetAmount - goal.savedAmount;
  const isCompleted = pct >= 100;

  const handleDeposit = async () => {
    if (!deposit || parseFloat(deposit) <= 0) return;
    try {
      await goalService.update(goal._id, {
        savedAmount: Math.min(goal.savedAmount + parseFloat(deposit), goal.targetAmount),
        status: goal.savedAmount + parseFloat(deposit) >= goal.targetAmount ? 'completed' : 'active'
      });
      toast.success('Progress updated!');
      setDeposit('');
      onUpdate();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className={`goal-card card ${isCompleted ? 'completed' : ''}`}>
      <div className="goal-header">
        <div className="goal-icon-wrapper" style={{ background: goal.color + '20' }}>
          <span>{GOAL_ICONS[goal.category] || '🎯'}</span>
        </div>
        <div className="goal-info">
          <h3 className="goal-title">{goal.title}</h3>
          <p className="goal-category">{goal.category}</p>
        </div>
        <div className="goal-actions">
          {isCompleted && <span className="badge badge-income">✓ Complete</span>}
          <button onClick={() => onDelete(goal._id)} className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>✕</button>
        </div>
      </div>

      {goal.description && <p className="goal-desc">{goal.description}</p>}

      {/* Progress Bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Progress</span>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: goal.color }}>{pct}%</span>
        </div>
        <div className="goal-progress-bar">
          <div className="goal-progress-fill" style={{ width: `${pct}%`, background: goal.color }} />
        </div>
      </div>

      {/* Amounts */}
      <div className="goal-amounts">
        <div>
          <p className="amount-label">Saved</p>
          <p className="amount-value" style={{ color: 'var(--accent-success)' }}>{formatCurrency(goal.savedAmount)}</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p className="amount-label">Target</p>
          <p className="amount-value">{formatCurrency(goal.targetAmount)}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p className="amount-label">Remaining</p>
          <p className="amount-value" style={{ color: 'var(--accent-danger)' }}>{formatCurrency(Math.max(remaining, 0))}</p>
        </div>
      </div>

      {/* Target Date */}
      <p className="goal-deadline">📅 Target: {format(new Date(goal.targetDate), 'dd MMM yyyy')}</p>

      {/* Deposit */}
      {!isCompleted && (
        <div className="goal-deposit">
          <input
            type="number" value={deposit}
            onChange={e => setDeposit(e.target.value)}
            className="form-control" placeholder="Add amount..."
            style={{ flex: 1 }}
          />
          <button onClick={handleDeposit} className="btn btn-primary btn-sm">Add</button>
        </div>
      )}
    </div>
  );
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', targetAmount: '', savedAmount: '0',
    targetDate: '', category: 'Other', color: '#6366f1'
  });
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await goalService.getAll();
      setGoals(res.data.goals);
    } catch {
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGoals(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.targetAmount || !form.targetDate) {
      toast.error('Please fill required fields');
      return;
    }
    setSaving(true);
    try {
      await goalService.create({ ...form, targetAmount: parseFloat(form.targetAmount), savedAmount: parseFloat(form.savedAmount) || 0 });
      toast.success('Goal created!');
      setShowForm(false);
      setForm({ title: '', description: '', targetAmount: '', savedAmount: '0', targetDate: '', category: 'Other', color: '#6366f1' });
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try {
      await goalService.delete(id);
      toast.success('Goal deleted');
      fetchGoals();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  return (
    <div className="goals-page">
      <div className="page-header">
        <div>
          <h2 className="page-h2">Financial Goals</h2>
          <p className="page-desc">{activeGoals.length} active · {completedGoals.length} completed</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary btn-sm">+ New Goal</button>
      </div>

      {showForm && (
        <div className="card goal-form-card">
          <h3 style={{ marginBottom: 20, fontFamily: 'var(--font-display)' }}>Create New Goal</h3>
          <form onSubmit={handleSubmit} className="goal-form">
            <div className="form-row2">
              <div className="form-group">
                <label className="form-label">Goal Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="form-control" placeholder="e.g., Buy Laptop" />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="form-control">
                  {GOAL_CATEGORIES.map(c => <option key={c} value={c}>{GOAL_ICONS[c]} {c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="form-control" placeholder="Optional details..." />
            </div>
            <div className="form-row2">
              <div className="form-group">
                <label className="form-label">Target Amount (₹) *</label>
                <input type="number" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })}
                  className="form-control" placeholder="80000" min="1" />
              </div>
              <div className="form-group">
                <label className="form-label">Already Saved (₹)</label>
                <input type="number" value={form.savedAmount} onChange={e => setForm({ ...form, savedAmount: e.target.value })}
                  className="form-control" placeholder="0" min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Target Date *</label>
                <input type="date" value={form.targetDate} onChange={e => setForm({ ...form, targetDate: e.target.value })}
                  className="form-control" min={new Date().toISOString().split('T')[0]} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Color</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map(c => (
                  <button key={c} type="button"
                    onClick={() => setForm({ ...form, color: c })}
                    style={{
                      width: 32, height: 32, borderRadius: '50%', background: c, border: 'none',
                      cursor: 'pointer', outline: form.color === c ? `3px solid ${c}` : '3px solid transparent',
                      outlineOffset: 2, transition: 'all 0.15s'
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Goal'}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : goals.length === 0 ? (
        <div className="card" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎯</div>
          <p style={{ fontWeight: 600 }}>No goals yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 8 }}>Create a savings goal to start tracking your progress</p>
        </div>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <div>
              <h3 className="section-label">Active Goals</h3>
              <div className="goals-grid">
                {activeGoals.map(g => <GoalCard key={g._id} goal={g} onUpdate={fetchGoals} onDelete={handleDelete} />)}
              </div>
            </div>
          )}
          {completedGoals.length > 0 && (
            <div>
              <h3 className="section-label">Completed Goals 🎉</h3>
              <div className="goals-grid">
                {completedGoals.map(g => <GoalCard key={g._id} goal={g} onUpdate={fetchGoals} onDelete={handleDelete} />)}
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        .goals-page { display: flex; flex-direction: column; gap: 20px; }
        .page-header { display: flex; align-items: flex-start; justify-content: space-between; }
        .page-h2 { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; }
        .page-desc { font-size: 0.82rem; color: var(--text-muted); margin-top: 4px; }
        .section-label { font-family: var(--font-display); font-size: 0.88rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; }
        .goal-form-card { padding: 24px 28px; }
        .goal-form { display: flex; flex-direction: column; gap: 16px; }
        .form-row2 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .goals-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .goal-card { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
        .goal-card.completed { opacity: 0.85; }
        .goal-header { display: flex; align-items: flex-start; gap: 12px; }
        .goal-icon-wrapper { width: 44px; height: 44px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0; }
        .goal-info { flex: 1; }
        .goal-title { font-family: var(--font-display); font-weight: 700; font-size: 0.95rem; }
        .goal-category { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
        .goal-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .goal-desc { font-size: 0.83rem; color: var(--text-secondary); }
        .goal-progress-bar { height: 10px; background: var(--bg-tertiary); border-radius: var(--radius-full); overflow: hidden; }
        .goal-progress-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.8s ease; }
        .goal-amounts { display: flex; justify-content: space-between; }
        .amount-label { font-size: 0.7rem; color: var(--text-muted); font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 2px; }
        .amount-value { font-family: var(--font-display); font-weight: 700; font-size: 0.9rem; }
        .goal-deadline { font-size: 0.78rem; color: var(--text-muted); }
        .goal-deposit { display: flex; gap: 8px; }

        @media (max-width: 1100px) { .goals-grid { grid-template-columns: repeat(2, 1fr); } .form-row2 { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 640px) { .goals-grid { grid-template-columns: 1fr; } .form-row2 { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default Goals;
