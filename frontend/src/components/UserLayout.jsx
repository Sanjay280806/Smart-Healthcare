import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/user', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/user/appointments', label: 'Appointments', icon: '📅' },
  { to: '/user/tests', label: 'Medical Tests', icon: '🔬' },
  { to: '/user/emergency', label: 'Emergency', icon: '🚨' },
  { to: '/user/delivery', label: 'Medicine Delivery', icon: '💊' },
  { to: '/user/reminders', label: 'Reminders', icon: '🔔' },
  { to: '/user/profile', label: 'My Profile', icon: '👤' },
];

export default function UserLayout() {
  const { patient, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="patient-theme app-layout" style={{ background: 'var(--bg-dark)' }}>
      <aside className="sidebar glass-panel" style={{ background: 'var(--sidebar-bg)' }}>
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon">💊</div>
            <div className="logo-text">
              <h2>MediAlert</h2>
              <span>Patient Portal</span>
            </div>
          </div>
        </div>

        {patient && (
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
              {patient.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{patient.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Age {patient.age} · {patient.bloodGroup || 'N/A'}</div>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({ background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent' })}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <div className="divider" />
          <div
            onClick={handleLogout}
            className="nav-item"
            style={{ color: 'var(--danger)' }}
          >
            <span className="icon">🚪</span>
            Logout
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
