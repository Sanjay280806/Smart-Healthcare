import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { bookMedicalTest, getPatientTests, deleteMedicalTest } from '../../api';
import toast from 'react-hot-toast';

const testTypes = ['X-Ray', 'MRI', 'CT Scan', 'Blood Test', 'Urine Test', 'ECG', 'Ultrasound'];
const testIcons = { 'X-Ray': '☢️', 'MRI': '🧲', 'CT Scan': '🖥️', 'Blood Test': '🩸', 'Urine Test': '🧪', 'ECG': '💓', 'Ultrasound': '📡' };
const times = ['08:00 AM','08:30 AM','09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','12:00 PM','02:00 PM','02:30 PM','03:00 PM','04:00 PM'];

export default function MedicalTests() {
  const { patient } = useAuth();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ testType: 'Blood Test', date: '', time: times[0], notes: '' });

  const loadTests = async () => {
    try { const r = await getPatientTests(patient._id); setTests(r.data); } catch {}
    setLoading(false);
  };

  useEffect(() => { loadTests(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await bookMedicalTest({ ...form, patientId: patient._id, patientName: patient.name });
      toast.success(`${form.testType} booked for ${form.date} 🔬`);
      setShowForm(false);
      setForm({ testType: 'Blood Test', date: '', time: times[0], notes: '' });
      loadTests();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to book'); }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    try { await deleteMedicalTest(id); toast.success('Test booking cancelled'); loadTests(); }
    catch { toast.error('Failed to cancel'); }
  };

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div><h2>🔬 Medical Tests</h2><p>Book X-Ray, MRI, Blood Tests and more</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Book Test</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 14, marginBottom: 28 }}>
        {testTypes.map(t => (
          <div className="glass-panel" key={t} style={{
            background: form.testType === t ? 'rgba(59,130,246,0.15)' : 'var(--bg-card)',
            border: `1.5px solid ${form.testType === t ? 'var(--primary)' : 'var(--border)'}`,
            borderRadius: 14, padding: 18, textAlign: 'center', cursor: 'pointer',
            transition: 'all 0.2s',
          }} onClick={() => { setForm({ ...form, testType: t }); setShowForm(true); }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{testIcons[t]}</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{t}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal animate-slide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🔬 Book {form.testType}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Test Type</label>
                <select className="form-select" value={form.testType} onChange={e => setForm({ ...form, testType: e.target.value })}>
                  {testTypes.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="date" required min={new Date().toISOString().split('T')[0]}
                    value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Slot</label>
                  <select className="form-select" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}>
                    {times.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <textarea className="form-textarea" placeholder="Any prior reports or doctor's instructions..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary flex-1" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary flex-1" type="submit" disabled={submitting}>
                  {submitting ? '⏳...' : '✅ Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
        tests.length === 0 ? <div className="card glass-panel empty-state"><div className="icon">🔬</div><p>No test bookings yet</p></div> :
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tests.map(t => (
            <div key={t._id} className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                {testIcons[t.testType] || '🔬'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{t.testType}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>📅 {t.date} &nbsp; 🕒 {t.time}</div>
                {t.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>📝 {t.notes}</div>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                <span className={`badge badge-${t.status.toLowerCase()}`}>{t.status}</span>
                {t.status === 'Pending' && <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t._id)}>Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
