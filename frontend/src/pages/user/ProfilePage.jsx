import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updatePatient } from '../../api';
import toast from 'react-hot-toast';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const medicalConditions = ['Diabetes', 'Hypertension', 'Heart Disease', 'Asthma', 'Arthritis', 'Kidney Disease', 'Cancer', 'Stroke', 'None'];

export default function ProfilePage() {
  const { patient, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...patient, allergies: patient?.allergies?.join(', ') || '' });

  const toggleCondition = (c) => {
    setForm(prev => ({
      ...prev,
      medicalHistory: (prev.medicalHistory || []).includes(c)
        ? (prev.medicalHistory || []).filter(x => x !== c)
        : [...(prev.medicalHistory || []), c]
    }));
  };

  const [medInput, setMedInput] = useState('');
  const [medList, setMedList] = useState(patient?.medications || []);
  const [medForm, setMedForm] = useState({ name: '', dosage: '', frequency: '', timing: '' });

  const addMedication = () => {
    if (!medForm.name) return;
    setMedList([...medList, medForm]);
    setMedForm({ name: '', dosage: '', frequency: '', timing: '' });
  };

  const removeMedication = (i) => setMedList(medList.filter((_, idx) => idx !== i));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        allergies: form.allergies ? form.allergies.split(',').map(s => s.trim()) : [],
        medications: medList,
      };
      const res = await updatePatient(patient._id, payload);
      login(res.data);
      toast.success('Profile updated successfully! ✅');
      setEditing(false);
    } catch (err) {
      toast.error('Failed to update profile');
    }
    setSaving(false);
  };

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div><h2>👤 My Profile</h2><p>Manage your personal and medical information</p></div>
        {!editing && <button className="btn btn-primary" onClick={() => setEditing(true)}>✏️ Edit Profile</button>}
      </div>

      <div className="grid-2">
        {/* Personal info card */}
        <div className="card glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div className="avatar avatar-lg" style={{ width: 64, height: 64, fontSize: 24, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}>
              {patient?.name?.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{patient?.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{patient?.email}</div>
              <div style={{ fontSize: 13, color: 'var(--primary)', marginTop: 4 }}>Age {patient?.age} · {patient?.gender}</div>
            </div>
          </div>

          {!editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                ['📱 Phone', patient?.phone],
                ['🩸 Blood Group', patient?.bloodGroup],
                ['🏠 Address', patient?.address],
                ['💊 Allergies', patient?.allergies?.join(', ') || 'None'],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{value || '—'}</span>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input className="form-input" type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select className="form-select" value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    {bloodGroups.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Allergies (comma separated)</label>
                <input className="form-input" value={form.allergies} onChange={e => setForm({ ...form, allergies: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-secondary flex-1" onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
                  {saving ? '⏳ Saving...' : '✅ Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Medical history */}
          <div className="card glass-panel">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>🏥 Medical History</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {editing ? medicalConditions.map(c => (
                <span key={c} onClick={() => toggleCondition(c)} style={{
                  padding: '5px 12px', borderRadius: 100, fontSize: 12, cursor: 'pointer',
                  background: (form.medicalHistory || []).includes(c) ? 'var(--primary)' : 'var(--bg-darker)',
                  border: `1.5px solid ${(form.medicalHistory || []).includes(c) ? 'var(--primary)' : 'var(--border)'}`,
                  color: (form.medicalHistory || []).includes(c) ? '#fff' : 'var(--text-secondary)',
                  transition: 'all 0.2s'
                }}>{c}</span>
              )) : (
                patient?.medicalHistory?.length ? patient.medicalHistory.map(c => (
                  <span key={c} className="badge badge-pending">{c}</span>
                )) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No conditions recorded</span>
              )}
            </div>
          </div>

          {/* Medications */}
          <div className="card glass-panel">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>💊 Medications</h3>
            {medList.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No medications listed</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                {medList.map((m, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'var(--bg-darker)', borderRadius: 10 }}>
                    <span style={{ fontSize: 16 }}>💊</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.dosage} · {m.frequency} · {m.timing}</div>
                    </div>
                    {editing && <button className="btn btn-danger btn-sm" onClick={() => removeMedication(i)}>✕</button>}
                  </div>
                ))}
              </div>
            )}
            {editing && (
              <div style={{ background: 'var(--bg-darker)', borderRadius: 12, padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>Add Medication</div>
                <div className="form-row" style={{ marginBottom: 8 }}>
                  <input className="form-input" placeholder="Medicine name" value={medForm.name} onChange={e => setMedForm({ ...medForm, name: e.target.value })} />
                  <input className="form-input" placeholder="Dosage (e.g. 500mg)" value={medForm.dosage} onChange={e => setMedForm({ ...medForm, dosage: e.target.value })} />
                </div>
                <div className="form-row" style={{ marginBottom: 8 }}>
                  <input className="form-input" placeholder="Frequency (Twice daily)" value={medForm.frequency} onChange={e => setMedForm({ ...medForm, frequency: e.target.value })} />
                  <input className="form-input" placeholder="Timing (With food)" value={medForm.timing} onChange={e => setMedForm({ ...medForm, timing: e.target.value })} />
                </div>
                <button type="button" className="btn btn-success btn-sm" onClick={addMedication}>+ Add</button>
              </div>
            )}
          </div>

          {/* Emergency contact */}
          <div className="card glass-panel">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>🆘 Emergency Contact</h3>
            {patient?.emergencyContact?.name ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  ['👤 Name', patient.emergencyContact.name],
                  ['📱 Phone', patient.emergencyContact.phone],
                  ['💝 Relation', patient.emergencyContact.relation],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{val || '—'}</span>
                  </div>
                ))}
              </div>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No emergency contact set. Please edit your profile to add one.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
