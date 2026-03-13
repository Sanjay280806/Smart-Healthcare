import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EmergencyPopup from './EmergencyPopup';

const navItems = [
  { to: '/hospital', label: 'Dashboard', icon: '📊', end: true },
  { to: '/hospital/appointments', label: 'Appointments', icon: '📅' },
  { to: '/hospital/patients', label: 'Patients', icon: '👥' },
  { to: '/hospital/diagnostics', label: 'Diagnostics', icon: '🔬' },
  { to: '/hospital/reports', label: 'Reports', icon: '📈' },
];

export default function HospitalLayout() {
  const navigate = useNavigate();
  const { admin, adminLogout } = useAuth();
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={`${darkMode ? '' : 'hospital-theme'} app-layout`}>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon" style={{ background: 'linear-gradient(135deg, #10b981, #0891b2)' }}>🏥</div>
            <div className="logo-text">
              <h2>MediAlert</h2>
              <span>Hospital Dashboard</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Logged in as</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--secondary)' }}>🔐 {admin?.name || 'Admin'}</div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <div className="divider" />
          <div
            onClick={() => {
              adminLogout();
              navigate('/hospital/login');
            }}
            className="nav-item"
            style={{ color: 'var(--danger)' }}
          >
            <span className="icon">🚪</span>
            Logout
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div className="topbar-title">
            <h1>Hospital Dashboard</h1>
            <p>Hospital-wide Overview</p>
          </div>
          <div className="topbar-actions">
            <button className="topbar-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>
        </div>
        <Outlet />
      </main>
      <EmergencyPopup />
    </div>
  );
}
