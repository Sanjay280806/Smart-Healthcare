import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getPatientReminders, setReminder, updateReminder, deleteReminder } from '../../api';
import toast from 'react-hot-toast';

const types = ['Medicine', 'Doctor Visit', 'Test', 'Other'];
const typeIcons = { Medicine: '💊', 'Doctor Visit': '👨‍⚕️', Test: '🔬', Other: '🔔' };

export default function RemindersPage() {
  const { patient } = useAuth();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ type: 'Medicine', message: '', scheduledAt: '' });

  const loadReminders = async () => {
    try { const r = await getPatientReminders(patient._id); setReminders(r.data); } catch {}
    setLoading(false);
  };

  useEffect(() => { loadReminders(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await setReminder({ ...form, patientId: patient._id, patientName: patient.name });
      toast.success('Reminder set! 🔔');
      setShowForm(false);
      setForm({ type: 'Medicine', message: '', scheduledAt: '' });
      loadReminders();
    } catch (err) { toast.error('Failed to set reminder'); }
    setSubmitting(false);
  };

  const markDone = async (id) => {
    try { await updateReminder(id, { completed: true }); toast.success('Reminder marked as done ✅'); loadReminders(); }
    catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    try { await deleteReminder(id); toast.success('Reminder deleted'); loadReminders(); }
    catch { toast.error('Failed to delete'); }
  };

  const pending = reminders.filter(r => !r.completed);
  const done = reminders.filter(r => r.completed);

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div><h2>🔔 Reminders</h2><p>Medicine schedules and doctor review reminders</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Add Reminder</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal animate-slide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🔔 New Reminder</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Type</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {types.map(t => (
                    <span key={t} onClick={() => setForm({ ...form, type: t })} style={{
                      padding: '8px 16px', borderRadius: 10, fontSize: 13, cursor: 'pointer',
                      background: form.type === t ? 'var(--primary)' : 'var(--bg-darker)',
                      border: `1.5px solid ${form.type === t ? 'var(--primary)' : 'var(--border)'}`,
                      color: form.type === t ? '#fff' : 'var(--text-secondary)',
                      transition: 'all 0.2s',
                    }}>{typeIcons[t]} {t}</span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <input className="form-input" required placeholder="e.g. Take Metformin 500mg with dinner"
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time</label>
                <input className="form-input" type="datetime-local" required
                  value={form.scheduledAt} onChange={e => setForm({ ...form, scheduledAt: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary flex-1" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary flex-1" type="submit" disabled={submitting}>
                  {submitting ? '⏳...' : '✅ Set Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
        <>
          {pending.length > 0 && (
            <div className="mb-6">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>⏰ Upcoming ({pending.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {pending.map(r => (
                  <div key={r._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                      {typeIcons[r.type] || '🔔'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{r.message}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        📅 {new Date(r.scheduledAt).toLocaleString()} · <span style={{ color: 'var(--primary)' }}>{r.type}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-success btn-sm" onClick={() => markDone(r._id)}>✓ Done</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {done.length > 0 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'var(--text-muted)' }}>✅ Completed ({done.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {done.slice(0, 5).map(r => (
                  <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, opacity: 0.6 }}>
                    <span style={{ fontSize: 18 }}>{typeIcons[r.type] || '🔔'}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, textDecoration: 'line-through' }}>{r.message}</div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reminders.length === 0 && (
            <div className="card empty-state"><div className="icon">🔔</div><p>No reminders set. Stay on top of your medications!</p></div>
          )}
        </>
      )}
    </div>
  );
}
