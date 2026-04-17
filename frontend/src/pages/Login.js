// ============================================================
// pages/Login.js
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.login(form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Demo login
  const demoLogin = async () => {
    setForm({ email: 'demo@fintrack.com', password: 'demo123' });
    setLoading(true);
    try {
      const res = await authService.login({ email: 'demo@fintrack.com', password: 'demo123' });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch {
      toast.error('Demo account not set up. Please register first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">₹</div>
          <h1>FinTrack</h1>
          <p>Your personal finance companion</p>
        </div>
        <div className="auth-features">
          {['📊 Visual spending analytics', '🎯 Goal-based savings tracking', '💡 Smart financial insights', '🌙 Dark mode support'].map(f => (
            <div key={f} className="auth-feature-item">{f}</div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box">
          <div className="auth-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} className="form-control"
                placeholder="you@example.com" autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password" value={form.password}
                  onChange={handleChange} className="form-control"
                  placeholder="••••••••"
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem'
                  }}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider"><span>or</span></div>

          <button onClick={demoLogin} className="btn btn-secondary btn-lg" style={{ width: '100%' }}>
            Try Demo Account
          </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
          display: flex; min-height: 100vh;
          background: var(--bg-primary);
        }
        .auth-left {
          flex: 1; background: linear-gradient(135deg, #0f172a, #1e1b4b);
          display: flex; flex-direction: column;
          justify-content: center; align-items: flex-start;
          padding: 4rem; gap: 3rem;
        }
        .auth-brand { display: flex; flex-direction: column; gap: 8px; }
        .auth-logo {
          width: 56px; height: 56px;
          background: var(--accent-primary);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.6rem; color: white; font-weight: 800;
          font-family: var(--font-display); margin-bottom: 8px;
        }
        .auth-brand h1 { font-size: 2.4rem; color: white; font-family: var(--font-display); }
        .auth-brand p { color: #94a3b8; font-size: 1rem; }
        .auth-features { display: flex; flex-direction: column; gap: 12px; }
        .auth-feature-item { color: #cbd5e1; font-size: 0.9rem; display: flex; align-items: center; gap: 8px; }
        .auth-right {
          width: 460px; display: flex; align-items: center;
          justify-content: center; padding: 2rem;
          background: var(--bg-secondary);
        }
        .auth-box { width: 100%; max-width: 380px; }
        .auth-header { margin-bottom: 2rem; }
        .auth-header h2 { font-size: 1.8rem; font-family: var(--font-display); margin-bottom: 6px; }
        .auth-header p { color: var(--text-secondary); }
        .auth-form { display: flex; flex-direction: column; gap: 16px; margin-bottom: 1rem; }
        .auth-divider {
          display: flex; align-items: center; gap: 12px;
          color: var(--text-muted); font-size: 0.82rem;
          margin: 16px 0;
        }
        .auth-divider::before, .auth-divider::after {
          content: ''; flex: 1; height: 1px; background: var(--border-color);
        }
        .auth-switch { text-align: center; margin-top: 16px; font-size: 0.88rem; color: var(--text-secondary); }
        @media (max-width: 768px) {
          .auth-left { display: none; }
          .auth-right { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default Login;
