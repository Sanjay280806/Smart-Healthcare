import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { bookAppointment, getPatientAppointments, deleteAppointment } from '../../api';
import toast from 'react-hot-toast';

const doctors = [
  { name: 'Dr. Rajesh Kumar', dept: 'Cardiology' },
  { name: 'Dr. Kavitha Reddy', dept: 'Radiology' },
  { name: 'Dr. Arjun Singh', dept: 'General Medicine' },
  { name: 'Dr. Vikram Seth', dept: 'Orthopedics' },
  { name: 'Dr. Priya Sharma', dept: 'Neurology' },
  { name: 'Dr. Ahmed Khan', dept: 'Diabetology' },
];

const types = ['Doctor Visit', 'Follow-up', 'Consultation'];
const times = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'];

export default function BookAppointment() {
  const { patient } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    doctorName: doctors[0].name,
    department: doctors[0].dept,
    type: 'Doctor Visit',
    date: '',
    time: times[0],
    notes: '',
  });

  const loadAppointments = async () => {
    try {
      const res = await getPatientAppointments(patient._id);
      setAppointments(res.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadAppointments(); }, []);

  const handleDoctorChange = (name) => {
    const doc = doctors.find(d => d.name === name);
    setForm({ ...form, doctorName: name, department: doc?.dept || '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await bookAppointment({ ...form, patientId: patient._id, patientName: patient.name });
      toast.success('Appointment booked successfully! 📅');
      setShowForm(false);
      setForm({ doctorName: doctors[0].name, department: doctors[0].dept, type: 'Doctor Visit', date: '', time: times[0], notes: '' });
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to book appointment');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    try {
      await deleteAppointment(id);
      toast.success('Appointment cancelled');
      loadAppointments();
    } catch {
      toast.error('Failed to cancel');
    }
  };

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div>
          <h2>📅 Book Appointment</h2>
          <p>Schedule your doctor visits</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Appointment</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal animate-slide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📅 Book New Appointment</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Select Doctor</label>
                <select className="form-select" value={form.doctorName} onChange={e => handleDoctorChange(e.target.value)}>
                  {doctors.map(d => <option key={d.name}>{d.name} — {d.dept}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Visit Type</label>
                  <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    {types.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="date" required min={new Date().toISOString().split('T')[0]}
                    value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {times.map(t => (
                    <span key={t} onClick={() => setForm({ ...form, time: t })} style={{
                      padding: '7px 14px', borderRadius: 8, fontSize: 12, cursor: 'pointer',
                      background: form.time === t ? 'var(--primary)' : 'var(--bg-darker)',
                      border: `1.5px solid ${form.time === t ? 'var(--primary)' : 'var(--border)'}`,
                      color: form.time === t ? '#fff' : 'var(--text-secondary)',
                      transition: 'all 0.2s',
                    }}>{t}</span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <textarea className="form-textarea" placeholder="Any specific concerns or symptoms..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary flex-1" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary flex-1" type="submit" disabled={submitting}>
                  {submitting ? '⏳ Booking...' : '✅ Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
        <div>
          {appointments.length === 0 ? (
            <div className="card glass-panel empty-state">
              <div className="icon">📅</div>
              <p>No appointments booked yet. Click "New Appointment" to get started.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {appointments.map(a => (
                <div key={a._id} className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div className="avatar avatar-lg" style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}>
                    {a.doctorName?.split(' ').pop().charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{a.doctorName}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      {a.type} · {a.department}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                      📅 {a.date} &nbsp; 🕒 {a.time}
                    </div>
                    {a.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>📝 {a.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                    <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                    {a.status === 'Pending' && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a._id)}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
