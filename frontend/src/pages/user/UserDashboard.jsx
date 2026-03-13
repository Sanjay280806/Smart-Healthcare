import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPatientAppointments, getPatientTests, getPatientReminders, getPatientDeliveries } from '../../api';

export default function UserDashboard() {
  const { patient } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [tests, setTests] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patient) return;
    Promise.all([
      getPatientAppointments(patient._id),
      getPatientTests(patient._id),
      getPatientReminders(patient._id),
      getPatientDeliveries(patient._id),
    ]).then(([a, t, r, d]) => {
      setAppointments(a.data);
      setTests(t.data);
      setReminders(r.data);
      setDeliveries(d.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [patient]);

  const upcoming = appointments.filter(a => a.status !== 'Completed' && a.status !== 'Cancelled');
  const upcomingTests = tests.filter(t => t.status !== 'Completed' && t.status !== 'Cancelled');
  const activeDeliveries = deliveries.filter(d => d.status !== 'Delivered' && d.status !== 'Cancelled');
  const pendingReminders = reminders.filter(r => !r.completed);

  const quickActions = [
    { icon: '📅', label: 'Book Appointment', path: '/user/appointments', color: '#3b82f6' },
    { icon: '🔬', label: 'Medical Test', path: '/user/tests', color: '#10b981' },
    { icon: '💊', label: 'Medicine Delivery', path: '/user/delivery', color: '#f59e0b' },
    { icon: '🚨', label: 'Emergency SOS', path: '/user/emergency', color: '#ef4444' },
  ];

  return (
    <div className="page animate-fade">
      {/* Welcome banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(99,102,241,0.05))',
        border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 'var(--radius)',
        padding: '24px 28px',
        marginBottom: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {patient?.name?.split(' ')[0]}! 👋
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Here's your health overview for today, {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Blood Group</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--danger)' }}>{patient?.bloodGroup || 'N/A'}</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Pending Appointments', value: upcoming.length, icon: '📅', color: '#3b82f6' },
          { label: 'Upcoming Tests', value: upcomingTests.length, icon: '🔬', color: '#10b981' },
          { label: 'Active Deliveries', value: activeDeliveries.length, icon: '💊', color: '#f59e0b' },
          { label: 'Reminders', value: pendingReminders.length, icon: '🔔', color: '#8b5cf6' },
        ].map((s, i) => (
          <div className="stat-card glass-panel" key={i} style={{ padding: '24px' }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
            <div className="stat-icon">{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="card mb-6 glass-panel">
        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
          {quickActions.map(a => (
            <button
              key={a.path}
              onClick={() => navigate(a.path)}
              style={{
                background: `linear-gradient(135deg, ${a.color}15, transparent)`,
                border: `1px solid ${a.color}33`,
                borderRadius: 14,
                padding: '20px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                transition: 'all 0.25s',
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                boxShadow: `0 4px 12px ${a.color}15`
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <span style={{ fontSize: 32 }}>{a.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'center' }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Upcoming appointments */}
        <div className="card glass-panel">
          <div className="section-header">
            <h3>📅 Upcoming Appointments</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/user/appointments')}>+ Book</button>
          </div>
          {loading ? <div className="loading-wrap"><div className="spinner" /></div> :
            upcoming.length === 0 ? <div className="empty-state"><div className="icon">📅</div><p>No upcoming appointments</p></div> :
            upcoming.slice(0, 4).map(a => (
              <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div className="avatar" style={{ width: 38, height: 38, fontSize: 12, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}>
                  {a.patientName?.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{a.doctorName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.type} · {a.date} at {a.time}</div>
                </div>
                <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
              </div>
            ))
          }
        </div>

        {/* Medical tests */}
        <div className="card glass-panel">
          <div className="section-header">
            <h3>🔬 Medical Tests</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/user/tests')}>+ Book</button>
          </div>
          {loading ? <div className="loading-wrap"><div className="spinner" /></div> :
            upcomingTests.length === 0 ? <div className="empty-state"><div className="icon">🔬</div><p>No tests booked</p></div> :
            upcomingTests.slice(0, 4).map(t => (
              <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                  🔬
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.testType}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.date} at {t.time}</div>
                </div>
                <span className={`badge badge-${t.status.toLowerCase()}`}>{t.status}</span>
              </div>
            ))
          }
        </div>
      </div>

      {/* Medical info */}
      {patient?.medications?.length > 0 && (
        <div className="card mt-6 glass-panel">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>💊 Current Medications</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Timing</th>
                </tr>
              </thead>
              <tbody>
                {patient.medications.map((m, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td>{m.dosage}</td>
                    <td>{m.frequency}</td>
                    <td>{m.timing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
