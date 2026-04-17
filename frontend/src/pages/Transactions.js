// ============================================================
// pages/Transactions.js
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { transactionService } from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const CATEGORIES = [
  'All', 'Food', 'Rent', 'Transport', 'Shopping', 'Healthcare', 'Education',
  'Entertainment', 'Utilities', 'Insurance', 'Travel', 'Subscription',
  'Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income', 'Other Expense'
];

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '' });
  const [deletingId, setDeletingId] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: currentPage, limit: 15 };
      if (filters.type) params.type = filters.type;
      if (filters.category && filters.category !== 'All') params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const res = await transactionService.getAll(params);
      setTransactions(res.data.transactions);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    setDeletingId(id);
    try {
      await transactionService.delete(id);
      toast.success('Transaction deleted');
      fetchTransactions();
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Payment Method', 'Note'];
    const rows = transactions.map(t => [
      format(new Date(t.date), 'dd-MM-yyyy'),
      t.type, t.category, t.amount, t.paymentMethod, t.note || ''
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'fintrack-transactions.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  return (
    <div className="transactions-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-h2">All Transactions</h2>
          <p className="page-desc">{total} total records</p>
        </div>
        <div className="header-actions">
          <button onClick={exportCSV} className="btn btn-secondary btn-sm">⬇ Export CSV</button>
          <Link to="/transactions/add" className="btn btn-primary btn-sm">+ Add Transaction</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card filters-card">
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Type</label>
            <select name="type" value={filters.type} onChange={handleFilterChange} className="form-control">
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select name="category" value={filters.category} onChange={handleFilterChange} className="form-control">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">From Date</label>
            <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="form-control" />
          </div>
          <div className="form-group">
            <label className="form-label">To Date</label>
            <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="form-control" />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={() => { setFilters({ type: '', category: '', startDate: '', endDate: '' }); setCurrentPage(1); }}
              className="btn btn-secondary"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card table-card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📋</div>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>No transactions found</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 16 }}>Try adjusting your filters or add a new transaction</p>
            <Link to="/transactions/add" className="btn btn-primary btn-sm">+ Add Transaction</Link>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Note</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(tx => (
                    <tr key={tx._id}>
                      <td>{format(new Date(tx.date), 'dd MMM yyyy')}</td>
                      <td>
                        <span className={`badge badge-${tx.type}`}>
                          {tx.type === 'income' ? '↑' : '↓'} {tx.type}
                        </span>
                      </td>
                      <td>{tx.category}</td>
                      <td className="note-cell">{tx.note || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td>{tx.paymentMethod}</td>
                      <td className={`amount-cell ${tx.type}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/transactions/edit/${tx._id}`} className="btn-icon btn-sm" title="Edit">✎</Link>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(tx._id)}
                            disabled={deletingId === tx._id}
                          >
                            {deletingId === tx._id ? '...' : '✕'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination">
              <button
                className="btn btn-secondary btn-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                ← Prev
              </button>
              <span className="page-info">Page {currentPage} of {totalPages}</span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                Next →
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        .transactions-page { display: flex; flex-direction: column; gap: 20px; }
        .page-header { display: flex; align-items: flex-start; justify-content: space-between; }
        .page-h2 { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; }
        .page-desc { font-size: 0.82rem; color: var(--text-muted); margin-top: 4px; }
        .header-actions { display: flex; gap: 10px; }
        .filters-card { padding: 20px 24px; }
        .filters-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; align-items: end; }
        .table-card { overflow: hidden; }
        .table-wrapper { overflow-x: auto; }
        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th {
          padding: 12px 16px; text-align: left; font-size: 0.78rem;
          font-weight: 600; color: var(--text-muted); letter-spacing: 0.04em;
          background: var(--bg-tertiary); border-bottom: 1px solid var(--border-color);
          white-space: nowrap; text-transform: uppercase;
        }
        .data-table td {
          padding: 13px 16px; border-bottom: 1px solid var(--border-color);
          font-size: 0.87rem; vertical-align: middle;
        }
        .data-table tr:last-child td { border-bottom: none; }
        .data-table tbody tr:hover { background: var(--bg-tertiary); }
        .note-cell { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .amount-cell { font-family: var(--font-display); font-weight: 700; white-space: nowrap; }
        .amount-cell.income { color: var(--accent-success); }
        .amount-cell.expense { color: var(--accent-danger); }
        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; padding: 16px; border-top: 1px solid var(--border-color); }
        .page-info { font-size: 0.85rem; color: var(--text-secondary); }
        .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; text-align: center; }

        @media (max-width: 900px) { .filters-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .filters-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default Transactions;
