import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { requestMedicineDelivery, getPatientDeliveries } from '../../api';
import toast from 'react-hot-toast';

const statusColors = { Pending: 'pending', Processing: 'processing', 'Out for Delivery': 'processing', Delivered: 'delivered', Cancelled: 'cancelled' };

export default function MedicineDelivery() {
  const { patient } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [medicines, setMedicines] = useState(['']);
  const [form, setForm] = useState({ deliveryAddress: patient?.address || '', phone: patient?.phone || '', notes: '' });

  const loadDeliveries = async () => {
    try { const r = await getPatientDeliveries(patient._id); setDeliveries(r.data); } catch {}
    setLoading(false);
  };

  useEffect(() => { loadDeliveries(); }, []);

  const addMedicine = () => setMedicines([...medicines, '']);
  const updateMedicine = (i, v) => { const m = [...medicines]; m[i] = v; setMedicines(m); };
  const removeMedicine = (i) => setMedicines(medicines.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validMeds = medicines.filter(m => m.trim());
    if (!validMeds.length) return toast.error('Add at least one medicine');
    setSubmitting(true);
    try {
      await requestMedicineDelivery({ ...form, medicines: validMeds, patientId: patient._id, patientName: patient.name });
      toast.success('Medicine delivery requested! 💊');
      setShowForm(false);
      setMedicines(['']);
      loadDeliveries();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to request'); }
    setSubmitting(false);
  };

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div><h2>💊 Medicine Delivery</h2><p>Get medicines delivered to your doorstep</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Request Delivery</button>
      </div>

      <div className="card mb-6 glass-panel" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(239,68,68,0.05))', border: '1px solid rgba(245,158,11,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 40 }}>🚚</span>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Home Medicine Delivery</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Can't visit the pharmacy? We deliver medicines right to your home within 24 hours.
            </p>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal animate-slide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>💊 Request Delivery</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Medicines Required</label>
                {medicines.map((m, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input className="form-input" placeholder={`Medicine ${i + 1} name & dosage`}
                      value={m} onChange={e => updateMedicine(i, e.target.value)} />
                    {medicines.length > 1 && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeMedicine(i)}>✕</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-secondary btn-sm" onClick={addMedicine}>+ Add Medicine</button>
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <textarea className="form-textarea" required placeholder="Full delivery address..." style={{ minHeight: 70 }}
                  value={form.deliveryAddress} onChange={e => setForm({ ...form, deliveryAddress: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <input className="form-input" required placeholder="Phone for delivery"
                  value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <input className="form-input" placeholder="e.g. Leave at the door"
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary flex-1" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary flex-1" type="submit" disabled={submitting}>
                  {submitting ? '⏳...' : '✅ Place Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
        deliveries.length === 0 ? <div className="card glass-panel empty-state"><div className="icon">🚚</div><p>No delivery requests yet</p></div> :
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {deliveries.map(d => (
            <div key={d._id} className="card glass-panel" style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <span style={{ fontSize: 28, marginTop: 4 }}>💊</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>Delivery Request</span>
                  <span className={`badge badge-${statusColors[d.status] || 'pending'}`}>{d.status}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {d.medicines.map((m, i) => (
                    <span key={i} style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>
                      💊 {m}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>📍 {d.deliveryAddress}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  🕒 Requested {new Date(d.requestedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
