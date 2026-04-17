// ============================================================
// pages/Register.js
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register({
        name: form.name,
        email: form.email,
        password: form.password
      });
      login(res.data.token, res.data.user);
      toast.success(`Welcome to FinTrack, ${res.data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return { level: 0, label: '' };
    if (p.length < 6) return { level: 1, label: 'Too short', color: '#ef4444' };
    if (p.length < 8) return { level: 2, label: 'Weak', color: '#f59e0b' };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) return { level: 4, label: 'Strong', color: '#10b981' };
    return { level: 3, label: 'Good', color: '#6366f1' };
  };

  const strength = passwordStrength();

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">₹</div>
          <h1>FinTrack</h1>
          <p>Start your financial journey today</p>
        </div>
        <div style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.8 }}>
          <p>✓ Free to use</p>
          <p>✓ Secure & private</p>
          <p>✓ No credit card required</p>
          <p>✓ Works on all devices</p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Join thousands managing their finances smartly</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text" name="name" value={form.name}
                onChange={handleChange} className="form-control"
                placeholder="Ravi Kumar"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} className="form-control"
                placeholder="ravi@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" value={form.password}
                onChange={handleChange} className="form-control"
                placeholder="Minimum 6 characters"
              />
              {form.password && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 4, borderRadius: 2,
                        background: i <= strength.level ? strength.color : 'var(--border-color)',
                        transition: 'background 0.3s'
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: strength.color, marginTop: 4 }}>{strength.label}</p>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password" name="confirmPassword" value={form.confirmPassword}
                onChange={handleChange} className="form-control"
                placeholder="Re-enter password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page { display: flex; min-height: 100vh; background: var(--bg-primary); }
        .auth-left {
          flex: 1; background: linear-gradient(135deg, #0f172a, #1e1b4b);
          display: flex; flex-direction: column;
          justify-content: center; align-items: flex-start;
          padding: 4rem; gap: 2.5rem;
        }
        .auth-brand { display: flex; flex-direction: column; gap: 8px; }
        .auth-logo {
          width: 56px; height: 56px; background: var(--accent-primary);
          border-radius: 14px; display: flex; align-items: center; justify-content: center;
          font-size: 1.6rem; color: white; font-weight: 800;
          font-family: var(--font-display); margin-bottom: 8px;
        }
        .auth-brand h1 { font-size: 2.4rem; color: white; font-family: var(--font-display); }
        .auth-brand p { color: #94a3b8; }
        .auth-right {
          width: 460px; display: flex; align-items: center;
          justify-content: center; padding: 2rem;
          background: var(--bg-secondary);
          overflow-y: auto;
        }
        .auth-box { width: 100%; max-width: 380px; }
        .auth-header { margin-bottom: 2rem; }
        .auth-header h2 { font-size: 1.8rem; font-family: var(--font-display); margin-bottom: 6px; }
        .auth-header p { color: var(--text-secondary); }
        .auth-form { display: flex; flex-direction: column; gap: 16px; }
        .auth-switch { text-align: center; margin-top: 20px; font-size: 0.88rem; color: var(--text-secondary); }
        @media (max-width: 768px) {
          .auth-left { display: none; }
          .auth-right { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default Register;
