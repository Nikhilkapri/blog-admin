import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import Topbar from '../components/admin/Topbar';
import './AdminLayout.css';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="admin-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className={`admin-main ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <Topbar onMenuToggle={() => setSidebarOpen(o => !o)} />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
