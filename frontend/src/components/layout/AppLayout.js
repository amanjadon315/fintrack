// ============================================================
// components/layout/AppLayout.js
// ============================================================

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-content">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="page-wrapper page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
