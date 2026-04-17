// ============================================================
// components/layout/Header.js
// ============================================================

import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/api';
import toast from 'react-hot-toast';

const pageTitles = {
  '/dashboard':       { title: 'Dashboard',      subtitle: 'Your financial overview' },
  '/transactions':    { title: 'Transactions',   subtitle: 'Manage your income & expenses' },
  '/transactions/add':{ title: 'Add Transaction',subtitle: 'Record a new transaction' },
  '/budgets':         { title: 'Budgets',        subtitle: 'Track your spending limits' },
  '/goals':           { title: 'Goals',          subtitle: 'Track your savings goals' },
  '/analytics':       { title: 'Analytics',      subtitle: 'Insights into your finances' },
  '/profile':         { title: 'Profile',        subtitle: 'Manage your account' },
};

const Header = ({ onMenuClick }) => {
  const { pathname } = useLocation();
  const { user, updateUser } = useAuth();
  const page = pageTitles[pathname] || { title: 'FinTrack', subtitle: '' };

  const toggleDarkMode = async () => {
    const newMode = !user.darkMode;
    try {
      const res = await profileService.update({ darkMode: newMode });
      updateUser(res.data.user);
    } catch {
      // Toggle locally even if API fails
      updateUser({ ...user, darkMode: newMode });
    }
    if (newMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="btn-icon mobile-menu-btn" onClick={onMenuClick}>
          ☰
        </button>
        <div>
          <h1 className="header-title">{page.title}</h1>
          <p className="header-subtitle">{page.subtitle}</p>
        </div>
      </div>

      <div className="header-right">
        <span className="header-greeting">{greeting}, {user?.name?.split(' ')[0]}! 👋</span>

        <button
          className="btn-icon dark-toggle"
          onClick={toggleDarkMode}
          title={user?.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {user?.darkMode ? '☀' : '◑'}
        </button>
      </div>

      <style>{`
        .app-header {
          height: var(--header-height);
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          position: sticky;
          top: 0;
          z-index: 30;
          box-shadow: var(--shadow-sm);
        }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .header-title { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; }
        .header-subtitle { font-size: 0.78rem; color: var(--text-muted); margin-top: 1px; }
        .header-right { display: flex; align-items: center; gap: 12px; }
        .header-greeting { font-size: 0.85rem; color: var(--text-secondary); font-weight: 500; }
        .mobile-menu-btn { display: none; font-size: 1.1rem; }
        .dark-toggle { font-size: 1rem; }

        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex; }
          .header-greeting { display: none; }
          .app-header { padding: 0 1rem; }
        }
      `}</style>
    </header>
  );
};

export default Header;
