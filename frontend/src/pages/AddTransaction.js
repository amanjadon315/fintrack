// ============================================================
// pages/AddTransaction.js - Add / Edit Transaction Form
// ============================================================

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { transactionService } from '../services/api';
import toast from 'react-hot-toast';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income'];
const EXPENSE_CATEGORIES = ['Food', 'Rent', 'Transport', 'Shopping', 'Healthcare', 'Education', 'Entertainment', 'Utilities', 'Insurance', 'Travel', 'Subscription', 'Other Expense'];
const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cheque', 'Other'];

const categoryIcons = {
  Food: '🍽', Rent: '🏠', Transport: '🚗', Shopping: '🛍',
  Healthcare: '⚕', Education: '📚', Entertainment: '🎬',
  Utilities: '💡', Insurance: '🛡', Travel: '✈', Subscription: '📱',
  Salary: '💼', Freelance: '💻', Investment: '📈', Business: '🏢',
  Gift: '🎁', 'Other Income': '💰', 'Other Expense': '💸'
};

const AddTransaction = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
    paymentMethod: 'UPI',
    isRecurring: false,
    recurringFrequency: '',
    tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  // If editing, load existing transaction
  useEffect(() => {
    if (!isEdit) return;
    const loadTransaction = async () => {
      try {
        const res = await transactionService.getAll({ limit: 1 });
        // Fetch single transaction via list (workaround without a GET by ID endpoint)
        // In production, add GET /api/transactions/:id endpoint
        setFetchLoading(false);
      } catch {
        toast.error('Failed to load transaction');
        navigate('/transactions');
      }
    };
    loadTransaction();
  }, [id, isEdit, navigate]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      // Reset category when type changes
      ...(name === 'type' ? { category: '' } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.category || !form.date) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (parseFloat(form.amount) <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        amount: parseFloat(form.amount),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        recurringFrequency: form.isRecurring ? form.recurringFrequency : null
      };

      if (isEdit) {
        await transactionService.update(id, payload);
        toast.success('Transaction updated!');
      } else {
        await transactionService.create(payload);
        toast.success('Transaction added!');
      }
      navigate('/transactions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;
  }

  return (
    <div className="add-tx-page">
      <div className="add-tx-container">
        <div className="add-tx-header">
          <h2>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <p>{isEdit ? 'Update transaction details' : 'Record a new income or expense'}</p>
        </div>

        <form onSubmit={handleSubmit} className="add-tx-form card">
          {/* Type Toggle */}
          <div className="type-toggle">
            <button
              type="button"
              className={`type-btn ${form.type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setForm({ ...form, type: 'expense', category: '' })}
            >
              ↓ Expense
            </button>
            <button
              type="button"
              className={`type-btn ${form.type === 'income' ? 'active income' : ''}`}
              onClick={() => setForm({ ...form, type: 'income', category: '' })}
            >
              ↑ Income
            </button>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label">Amount (₹) *</label>
            <input
              type="number" name="amount" value={form.amount}
              onChange={handleChange} className="form-control amount-input"
              placeholder="0.00" min="0.01" step="0.01"
            />
          </div>

          {/* Category Grid */}
          <div className="form-group">
            <label className="form-label">Category *</label>
            <div className="category-grid">
              {categories.map(cat => (
                <button
                  key={cat} type="button"
                  className={`category-btn ${form.category === cat ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, category: cat })}
                >
                  <span>{categoryIcons[cat]}</span>
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} className="form-control" />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} className="form-control">
                {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* Note */}
          <div className="form-group">
            <label className="form-label">Note</label>
            <input type="text" name="note" value={form.note} onChange={handleChange}
              className="form-control" placeholder="Optional description..." maxLength={200} />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated)</span></label>
            <input type="text" name="tags" value={form.tags} onChange={handleChange}
              className="form-control" placeholder="e.g., work, personal, family" />
          </div>

          {/* Recurring */}
          <div className="recurring-section">
            <label className="checkbox-label">
              <input type="checkbox" name="isRecurring" checked={form.isRecurring} onChange={handleChange} />
              <span>This is a recurring transaction</span>
            </label>
            {form.isRecurring && (
              <div className="form-row" style={{ marginTop: 12 }}>
                <div className="form-group">
                  <label className="form-label">Frequency</label>
                  <select name="recurringFrequency" value={form.recurringFrequency} onChange={handleChange} className="form-control">
                    <option value="">Select...</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input type="date" name="recurringEndDate" onChange={handleChange} className="form-control" />
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="button" onClick={() => navigate('/transactions')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Transaction' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .add-tx-page { display: flex; justify-content: center; }
        .add-tx-container { width: 100%; max-width: 680px; }
        .add-tx-header { margin-bottom: 24px; }
        .add-tx-header h2 { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; }
        .add-tx-header p { color: var(--text-secondary); font-size: 0.88rem; margin-top: 4px; }
        .add-tx-form { padding: 28px 32px; display: flex; flex-direction: column; gap: 22px; }
        .type-toggle { display: flex; gap: 0; background: var(--bg-tertiary); border-radius: var(--radius-md); padding: 4px; }
        .type-btn {
          flex: 1; padding: 10px; border-radius: calc(var(--radius-md) - 2px);
          border: none; background: transparent; font-weight: 600; font-size: 0.9rem;
          font-family: var(--font-display); transition: all 0.2s; cursor: pointer;
          color: var(--text-secondary);
        }
        .type-btn.active.expense { background: var(--accent-danger); color: white; box-shadow: 0 2px 8px rgba(239,68,68,0.3); }
        .type-btn.active.income { background: var(--accent-success); color: white; box-shadow: 0 2px 8px rgba(16,185,129,0.3); }
        .amount-input { font-size: 1.5rem; font-family: var(--font-display); font-weight: 700; text-align: center; }
        .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .category-btn {
          padding: 10px 8px; border: 1.5px solid var(--border-color); border-radius: var(--radius-md);
          background: var(--bg-secondary); cursor: pointer; transition: all 0.15s;
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          font-size: 0.75rem; color: var(--text-secondary); font-family: var(--font-body);
        }
        .category-btn span:first-child { font-size: 1.3rem; }
        .category-btn:hover { border-color: var(--accent-primary); background: var(--accent-primary-light); color: var(--accent-primary); }
        .category-btn.active { border-color: var(--accent-primary); background: var(--accent-primary-light); color: var(--accent-primary); font-weight: 600; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .recurring-section { background: var(--bg-tertiary); padding: 16px; border-radius: var(--radius-md); }
        .checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; font-weight: 500; font-size: 0.9rem; }
        .checkbox-label input { width: 16px; height: 16px; accent-color: var(--accent-primary); cursor: pointer; }
        .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 8px; border-top: 1px solid var(--border-color); }

        @media (max-width: 640px) {
          .category-grid { grid-template-columns: repeat(3, 1fr); }
          .form-row { grid-template-columns: 1fr; }
          .add-tx-form { padding: 20px; }
        }
      `}</style>
    </div>
  );
};

export default AddTransaction;
