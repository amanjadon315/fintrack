// ============================================================
// components/layout/Sidebar.js
// ============================================================

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard',    label: 'Dashboard',     icon: '◈' },
  { path: '/transactions', label: 'Transactions',  icon: '⇄' },
  { path: '/budgets',      label: 'Budgets',       icon: '◎' },
  { path: '/goals',        label: 'Goals',         icon: '◉' },
  { path: '/analytics',   label: 'Analytics',     icon: '◇' },
  { path: '/profile',      label: 'Profile',       icon: '◯' },
];

const Sidebar = ({ mobileOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 40, display: 'none'
          }}
          className="mobile-overlay"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">₹</div>
          <div className="logo-text">
            <span className="logo-name">FinTrack</span>
            <span className="logo-tagline">Finance Manager</span>
          </div>
        </div>

        {/* User Info */}
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <p className="user-name">{user?.name}</p>
            <p className="user-email">{user?.email}</p>
          </div>
        </div>

        {/* Nav divider */}
        <div className="sidebar-divider" />

        {/* Navigation */}
        <nav className="sidebar-nav">
          <p className="nav-section-label">MAIN MENU</p>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <span>⎋</span>
            <span>Logout</span>
          </button>
          <p className="sidebar-version">FinTrack v1.0.0</p>
        </div>
      </aside>

      <style>{`
        .sidebar {
          position: fixed;
          top: 0; left: 0;
          width: var(--sidebar-width);
          height: 100vh;
          background: var(--bg-sidebar);
          display: flex;
          flex-direction: column;
          z-index: 50;
          overflow-y: auto;
          transition: transform 0.3s ease;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 24px 20px 16px;
        }
        .logo-icon {
          width: 40px; height: 40px;
          background: var(--accent-primary);
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem;
          color: white;
          font-weight: 700;
          font-family: var(--font-display);
          flex-shrink: 0;
        }
        .logo-text { display: flex; flex-direction: column; }
        .logo-name { font-family: var(--font-display); font-size: 1rem; font-weight: 700; color: white; line-height: 1; }
        .logo-tagline { font-size: 0.7rem; color: var(--text-muted); margin-top: 2px; }
        .sidebar-user {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 20px;
          background: rgba(255,255,255,0.04);
          margin: 0 12px;
          border-radius: var(--radius-md);
        }
        .user-avatar {
          width: 36px; height: 36px;
          background: var(--accent-primary);
          border-radius: var(--radius-full);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.85rem; font-weight: 700;
          color: white;
          font-family: var(--font-display);
          flex-shrink: 0;
        }
        .user-info { overflow: hidden; }
        .user-name { font-size: 0.85rem; font-weight: 600; color: white; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .user-email { font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sidebar-divider { height: 1px; background: rgba(255,255,255,0.06); margin: 16px 20px; }
        .sidebar-nav { flex: 1; padding: 0 12px; display: flex; flex-direction: column; gap: 2px; }
        .nav-section-label { font-size: 0.65rem; font-weight: 700; color: var(--text-muted); letter-spacing: 0.08em; padding: 0 8px 8px; }
        .nav-item {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 12px;
          border-radius: var(--radius-md);
          color: var(--text-sidebar);
          font-size: 0.88rem;
          font-weight: 500;
          transition: var(--transition);
          text-decoration: none;
        }
        .nav-item:hover { background: var(--bg-sidebar-hover); color: white; }
        .nav-item.active { background: var(--accent-primary); color: white; box-shadow: 0 4px 12px rgba(99,102,241,0.35); }
        .nav-icon { font-size: 1rem; width: 20px; text-align: center; flex-shrink: 0; }
        .nav-label { font-family: var(--font-display); }
        .sidebar-footer { padding: 12px; margin-top: auto; }
        .logout-btn {
          width: 100%;
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: var(--radius-md);
          color: #ef4444;
          font-size: 0.88rem;
          font-family: var(--font-display);
          font-weight: 500;
          transition: var(--transition);
          cursor: pointer;
          margin-bottom: 8px;
        }
        .logout-btn:hover { background: rgba(239,68,68,0.2); }
        .sidebar-version { font-size: 0.68rem; color: var(--text-muted); text-align: center; }

        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar.mobile-open { transform: translateX(0); }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
