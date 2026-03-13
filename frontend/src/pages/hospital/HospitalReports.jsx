import { useState, useEffect } from 'react';
import { useEmergency } from '../../context/EmergencyContext';
import { updateEmergency } from '../../api';
import toast from 'react-hot-toast';

export default function HospitalReports() {
  const { emergencies, setEmergencies, fetchEmergencies, activeCount } = useEmergency();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEmergencies();
  }, [fetchEmergencies]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateEmergency(id, { status });
      toast.success('Emergency status updated');
      setEmergencies(prev => prev.map(e => e._id === id ? { ...e, status } : e));
    } catch {
      toast.error('Failed to update status');
    }
  };

  

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div>
          <h2>🚨 Emergency Logs & Reports</h2>
          <p>Monitor high-priority SOS alerts triggered by patients</p>
        </div>
        {activeCount > 0 && (
          <div style={{ background: 'var(--danger)', color: '#fff', padding: '8px 16px', borderRadius: 100, fontWeight: 700, animation: 'pulse-ring 2s infinite' }}>
            {activeCount} Active Emergency
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> :
         emergencies.length === 0 ? <div className="card empty-state"><div className="icon">✓</div><p>No emergency logs found</p></div> :
         emergencies.map(e => (
          <div key={e._id} className="card" style={{ 
            borderColor: e.status === 'Active' ? 'var(--danger)' : 'var(--border)',
            borderWidth: e.status === 'Active' ? 2 : 1,
            position: 'relative', overflow: 'hidden'
          }}>
            {e.status === 'Active' && <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 4, background: 'var(--danger)' }} />}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ fontSize: 32, marginTop: 4 }}>🆘</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800 }}>{e.patientName || 'Unknown Patient'}</h3>
                    <span className={`badge badge-${e.status.toLowerCase()}`}>{e.status}</span>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px', fontSize: 13, marginBottom: 16 }}>
                    <div><span style={{ color: 'var(--text-muted)' }}>📍 Location:</span> <strong>{e.location?.address || 'GPS Not found'}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>🕒 Time:</span> <strong>{new Date(e.triggeredAt).toLocaleString()}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>📱 Phone:</span> <strong>{e.phone || 'N/A'}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>🩸 Blood:</span> <strong style={{ color: 'var(--danger)' }}>{e.bloodGroup || 'N/A'}</strong></div>
                  </div>

                  <div style={{ background: 'var(--bg-darker)', padding: 12, borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}>
                    <div style={{ color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>Situation Description</div>
                    <div>{e.description || 'No additional details provided'}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
                  Hospitals notified:<br/>
                  <strong style={{ color: 'var(--text-primary)' }}>{e.hospitalsNotified?.length || 0} Facilities</strong>
                </div>
                
                <select
                  className="form-select"
                  style={{ width: 140, fontWeight: 600, borderColor: e.status === 'Active' ? 'var(--danger)' : 'var(--border)' }}
                  value={e.status}
                  onChange={(evt) => handleStatusChange(e._id, evt.target.value)}
                >
                  <option value="Active">🚨 Active</option>
                  <option value="Responded">🚑 Responded</option>
                  <option value="Resolved">✅ Resolved</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
