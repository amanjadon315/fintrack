// ============================================================
// pages/Profile.js - User Profile & Settings
// ============================================================

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    currency: user?.currency || 'INR',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(user?.darkMode || false);

  // ── Update Profile ────────────────────────────────────────
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      const res = await profileService.update({ ...profileForm, darkMode });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Update Password ───────────────────────────────────────
  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error('Please fill all password fields'); return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters'); return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    setSavingPassword(true);
    try {
      await profileService.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  // ── Dark Mode Toggle ──────────────────────────────────────
  const handleDarkModeToggle = async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      const res = await profileService.update({ darkMode: newMode });
      updateUser(res.data.user);
    } catch {
      // Revert if API fails
      setDarkMode(!newMode);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <div className="profile-page">
      {/* Profile Hero */}
      <div className="card profile-hero">
        <div className="profile-avatar-large">{initials}</div>
        <div className="profile-hero-info">
          <h2 className="profile-hero-name">{user?.name}</h2>
          <p className="profile-hero-email">{user?.email}</p>
          <p className="profile-hero-since">
            Member since {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : 'N/A'}
          </p>
        </div>
        <div className="profile-hero-badge">
          <span className="badge badge-info">Active</span>
        </div>
      </div>

      <div className="profile-grid">
        {/* Left column */}
        <div className="profile-col">
          {/* Edit Profile */}
          <div className="card profile-section">
            <h3 className="section-heading">
              <span className="section-icon">✎</span>
              Edit Profile
            </h3>
            <form onSubmit={handleProfileSave} className="profile-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="form-control"
                  placeholder="Your full name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  value={user?.email}
                  className="form-control"
                  disabled
                  style={{ opacity: 0.6, cursor: 'not-allowed' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Email cannot be changed
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Currency</label>
                <select
                  value={profileForm.currency}
                  onChange={e => setProfileForm({ ...profileForm, currency: e.target.value })}
                  className="form-control"
                >
                  <option value="INR">₹ Indian Rupee (INR)</option>
                  <option value="USD">$ US Dollar (USD)</option>
                  <option value="EUR">€ Euro (EUR)</option>
                  <option value="GBP">£ British Pound (GBP)</option>
                  <option value="JPY">¥ Japanese Yen (JPY)</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingProfile}
                style={{ alignSelf: 'flex-start' }}
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Appearance */}
          <div className="card profile-section">
            <h3 className="section-heading">
              <span className="section-icon">◑</span>
              Appearance
            </h3>
            <div className="appearance-row">
              <div>
                <p className="appearance-label">Dark Mode</p>
                <p className="appearance-desc">Switch between light and dark theme</p>
              </div>
              <button
                className={`toggle-switch ${darkMode ? 'on' : ''}`}
                onClick={handleDarkModeToggle}
                type="button"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="profile-col">
          {/* Change Password */}
          <div className="card profile-section">
            <h3 className="section-heading">
              <span className="section-icon">🔒</span>
              Change Password
            </h3>
            <form onSubmit={handlePasswordSave} className="profile-form">
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="form-control"
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="form-control"
                  placeholder="Min. 6 characters"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="form-control"
                  placeholder="Re-enter new password"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingPassword}
                style={{ alignSelf: 'flex-start' }}
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Account Info */}
          <div className="card profile-section">
            <h3 className="section-heading">
              <span className="section-icon">ℹ</span>
              Account Info
            </h3>
            <div className="info-list">
              {[
                { label: 'Account ID', value: user?._id?.slice(-8).toUpperCase() || '—' },
                { label: 'Joined', value: user?.createdAt ? format(new Date(user.createdAt), 'dd MMM yyyy') : '—' },
                { label: 'Currency', value: profileForm.currency },
                { label: 'Theme', value: darkMode ? 'Dark Mode' : 'Light Mode' },
                { label: 'Plan', value: 'Free Plan' },
              ].map(item => (
                <div key={item.label} className="info-row">
                  <span className="info-label">{item.label}</span>
                  <span className="info-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card profile-section danger-zone">
            <h3 className="section-heading" style={{ color: 'var(--accent-danger)' }}>
              <span className="section-icon">⚠</span>
              Danger Zone
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              These actions are irreversible. Please be careful.
            </p>
            <button
              className="btn btn-danger"
              onClick={() => toast.error('Account deletion requires backend implementation with email confirmation.')}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .profile-page { display: flex; flex-direction: column; gap: 20px; }

        /* Hero */
        .profile-hero {
          padding: 24px 28px;
          display: flex; align-items: center; gap: 20px;
        }
        .profile-avatar-large {
          width: 64px; height: 64px; border-radius: 50%;
          background: var(--accent-primary);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; font-weight: 800;
          color: white; font-family: var(--font-display);
          flex-shrink: 0;
          box-shadow: 0 0 0 4px var(--accent-primary-light);
        }
        .profile-hero-info { flex: 1; }
        .profile-hero-name { font-family: var(--font-display); font-size: 1.3rem; font-weight: 700; }
        .profile-hero-email { font-size: 0.85rem; color: var(--text-secondary); margin-top: 3px; }
        .profile-hero-since { font-size: 0.78rem; color: var(--text-muted); margin-top: 3px; }

        /* Grid */
        .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
        .profile-col { display: flex; flex-direction: column; gap: 20px; }

        /* Section */
        .profile-section { padding: 22px 24px; }
        .section-heading {
          display: flex; align-items: center; gap: 8px;
          font-family: var(--font-display); font-size: 0.95rem; font-weight: 700;
          margin-bottom: 18px;
        }
        .section-icon { font-size: 1rem; }

        /* Form */
        .profile-form { display: flex; flex-direction: column; gap: 16px; }

        /* Appearance Toggle */
        .appearance-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
        }
        .appearance-label { font-weight: 600; font-size: 0.9rem; }
        .appearance-desc { font-size: 0.78rem; color: var(--text-muted); margin-top: 2px; }

        /* Toggle Switch */
        .toggle-switch {
          width: 48px; height: 26px;
          background: var(--border-color);
          border-radius: var(--radius-full);
          border: none; cursor: pointer;
          position: relative; transition: background 0.25s;
          flex-shrink: 0;
        }
        .toggle-switch.on { background: var(--accent-primary); }
        .toggle-thumb {
          position: absolute; top: 3px; left: 3px;
          width: 20px; height: 20px;
          background: white; border-radius: 50%;
          transition: transform 0.25s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .toggle-switch.on .toggle-thumb { transform: translateX(22px); }

        /* Info List */
        .info-list { display: flex; flex-direction: column; }
        .info-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 11px 0;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.88rem;
        }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: var(--text-secondary); }
        .info-value { font-weight: 600; font-family: var(--font-display); }

        /* Danger Zone */
        .danger-zone { border-color: rgba(239,68,68,0.3); background: var(--accent-danger-light); }

        @media (max-width: 900px) {
          .profile-grid { grid-template-columns: 1fr; }
          .profile-hero { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
};

export default Profile;
