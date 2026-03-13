import { useState, useEffect } from 'react';
import { getAppointments, updateAppointment } from '../../api';
import toast from 'react-hot-toast';

export default function HospitalAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const fetchAppointments = async () => {
    try {
      const res = await getAppointments();
      setAppointments(res.data);
    } catch {
      toast.error('Failed to load appointments');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 15000); // 15s polling
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateAppointment(id, { status });
      toast.success('Status updated');
      setAppointments(appointments.map(a => a._id === id ? { ...a, status } : a));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = appointments.filter(a => {
    if (filter !== 'All' && a.status !== filter) return false;
    if (search && !a.patientName.toLowerCase().includes(search.toLowerCase()) && !a.doctorName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div>
          <h2>📅 Today's Appointments</h2>
          <p>Manage and track all doctor visits and consultations</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['All', 'Pending', 'Confirmed', 'Completed'].map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            >{f}</button>
          ))}
        </div>
      </div>

      <div className="search-bar" style={{ maxWidth: 400 }}>
        <span style={{ color: 'var(--text-muted)' }}>🔍</span>
        <input placeholder="Search patients or doctors..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Appointment Details</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="text-center" style={{ padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}/></td></tr> :
             filtered.length === 0 ? <tr><td colSpan="5" className="text-center" style={{ padding: 40, color: 'var(--text-muted)' }}>No appointments found</td></tr> :
             filtered.map(a => (
              <tr key={a._id}>
                <td>
                  <div className="patient-row">
                    <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{a.patientName.charAt(0)}</div>
                    <div className="patient-info">
                      <div className="name">{a.patientName}</div>
                      <div className="sub">{a.patientId?.phone || 'N/A'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{a.type}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dr. {a.doctorName.replace('Dr. ', '')}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{a.date}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.time}</div>
                </td>
                <td><span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span></td>
                <td>
                  <select
                    className="form-select" style={{ width: 130, padding: '6px 10px', fontSize: 12 }}
                    value={a.status} onChange={(e) => handleStatusChange(a._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
