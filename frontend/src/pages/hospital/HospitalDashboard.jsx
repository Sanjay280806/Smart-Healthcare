import { useState, useEffect } from 'react';
import { getDashboardStats } from '../../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function HospitalDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data);
    } catch {
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Auto-refresh every 10s
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!stats) return <div className="page"><div className="card empty-state">Failed to load data</div></div>;

  return (
    <div className="page animate-fade">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value">{stats.totalPatients}</div>
          <div className="stat-trend trend-up">↑ 12% from last week</div>
          <div className="stat-icon" style={{ color: 'var(--primary)' }}>👥</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Today's Appointments</div>
          <div className="stat-value">{stats.todayAppointments}</div>
          <div className="stat-trend trend-up">↑ 8% from yesterday</div>
          <div className="stat-icon" style={{ color: 'var(--secondary)' }}>📅</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Cases</div>
          <div className="stat-value">{stats.activeCases}</div>
          <div className="stat-icon" style={{ color: 'var(--primary)' }}>📈</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Bookings</div>
          <div className="stat-value">{stats.pendingBookings}</div>
          <div className="stat-trend trend-down">↓ 3 action required</div>
          <div className="stat-icon" style={{ color: 'var(--accent)' }}>🕒</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Weekly Patient Report</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'var(--bg-darker)' }} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                <Bar dataKey="appointments" fill="var(--primary)" name="Doctor Visits" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="tests" fill="var(--secondary)" name="Medical Tests" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="section-header">
            <h3>Recent Bookings</h3>
            <button className="btn btn-secondary btn-sm" onClick={fetchStats}>↻ Refresh</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stats.recentAppointments.map(a => (
              <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
                <div className="avatar" style={{ width: 36, height: 36, fontSize: 13, background: 'var(--bg-darker)' }}>
                  {a.patientId?.name?.charAt(0) || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{a.type}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.patientId?.name} • To: {a.doctorName}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{a.date} {a.time}</div>
                </div>
              </div>
            ))}
            
            {stats.recentAppointments.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No recent bookings</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
