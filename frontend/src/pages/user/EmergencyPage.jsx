import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { triggerEmergency, getPatientAppointments } from '../../api';
import toast from 'react-hot-toast';

export default function EmergencyPage() {
  const { patient } = useAuth();
  const [triggered, setTriggered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hospitals, setHospitals] = useState([]);
  const [emergency, setEmergency] = useState(null);
  const [description, setDescription] = useState('');

  const handleSOS = async () => {
    if (loading) return;
    setLoading(true);

    let location = { address: 'Location not available', lat: null, lng: null };
    try {
      const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 }));
      location = { lat: pos.coords.latitude, lng: pos.coords.longitude, address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}` };
    } catch {}

    try {
      const res = await triggerEmergency({
        patientId: patient._id,
        patientName: patient.name,
        phone: patient.phone,
        bloodGroup: patient.bloodGroup,
        location,
        description: description || 'Emergency alert triggered by patient',
      });
      setEmergency(res.data.emergency);
      setHospitals(res.data.hospitalsNotified);
      setTriggered(true);
      toast.error('🚨 EMERGENCY ALERT SENT! Help is on the way!', { duration: 6000 });
    } catch (err) {
      toast.error('Failed to send emergency alert');
    }
    setLoading(false);
  };

  const handleReset = () => {
    setTriggered(false);
    setEmergency(null);
    setHospitals([]);
    setDescription('');
  };

  return (
    <div className="page animate-fade">
      <div className="page-header">
        <h2>🚨 Emergency SOS</h2>
        <p>Press the button below in case of a medical emergency. Nearby hospitals will be notified immediately.</p>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {!triggered ? (
          <div className="card text-center glass-panel" style={{ padding: 48 }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>🆘</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Emergency Alert System</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7 }}>
                In case of a medical emergency, press the SOS button. Your location and medical information
                will be automatically sent to nearby hospitals and your emergency contact.
              </p>
            </div>

            <div className="form-group" style={{ textAlign: 'left', marginBottom: 32 }}>
              <label className="form-label">Brief description (optional)</label>
              <textarea className="form-textarea"
                placeholder="e.g. Chest pain, difficulty breathing, fell down..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ minHeight: 70 }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
              <button
                className="emergency-btn"
                onClick={handleSOS}
                disabled={loading}
                style={{ opacity: loading ? 0.7 : 1 }}
                aria-label="Emergency SOS Button"
              >
                <span className="sos-icon">🆘</span>
                <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: 2 }}>SOS</span>
                <span style={{ fontSize: 12, fontWeight: 500, opacity: 0.9 }}>
                  {loading ? 'SENDING...' : 'PRESS & HOLD'}
                </span>
              </button>
            </div>

            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 12,
              padding: '14px 18px',
              fontSize: 13,
              color: 'var(--text-muted)',
              lineHeight: 1.7,
            }}>
              ⚠️ Use only in genuine emergencies. Emergency contact: <strong style={{ color: 'var(--text-secondary)' }}>{patient?.emergencyContact?.name || 'Not set'}</strong>
              {patient?.emergencyContact?.phone && ` (${patient.emergencyContact.phone})`}
            </div>

            {/* Patient info card */}
            <div className="card mt-6 glass-panel" style={{ textAlign: 'left', background: 'var(--bg-darker)' }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>
                📋 Your Info Sent to Hospital
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', fontSize: 13 }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Name: </span><strong>{patient?.name}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Age: </span><strong>{patient?.age}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Blood: </span><strong style={{ color: 'var(--danger)' }}>{patient?.bloodGroup || 'N/A'}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Phone: </span><strong>{patient?.phone}</strong></div>
                {patient?.medicalHistory?.length > 0 && (
                  <div style={{ gridColumn: '1/-1' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Conditions: </span>
                    <strong>{patient.medicalHistory.join(', ')}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="card animate-slide glass-panel" style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--secondary)', marginBottom: 8 }}>
              Emergency Alert Sent!
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>
              Help is on the way. Stay calm. The following hospitals have been notified:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
              {hospitals.map((h, i) => (
                <div key={i} style={{
                  background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.2)',
                  borderRadius: 12,
                  padding: '12px 16px',
                  display: 'flex', alignItems: 'center', gap: 10,
                  fontSize: 14, fontWeight: 500,
                }}>
                  <span style={{ fontSize: 20 }}>🏥</span>
                  {h}
                  <span className="badge badge-confirmed" style={{ marginLeft: 'auto' }}>Notified</span>
                </div>
              ))}
            </div>

            <div style={{
              background: 'var(--bg-darker)', border: '1px solid var(--border)',
              borderRadius: 12, padding: 16, marginBottom: 24, fontSize: 13,
            }}>
              <div style={{ marginBottom: 6 }}>🕒 Alert sent at: <strong>{new Date(emergency?.triggeredAt).toLocaleTimeString()}</strong></div>
              <div>📍 Location: <strong>{emergency?.location?.address || 'N/A'}</strong></div>
            </div>

            <button className="btn btn-secondary w-full" onClick={handleReset}>
              ↩ Go Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
