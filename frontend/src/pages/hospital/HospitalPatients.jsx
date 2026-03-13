import { useState, useEffect } from 'react';
import { getAllPatients } from '../../api';
import toast from 'react-hot-toast';

export default function HospitalPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await getAllPatients();
        setPatients(res.data);
      } catch {
        toast.error('Failed to load patients');
      }
      setLoading(false);
    };
    fetchPatients();
  }, []);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  return (
    <div className="page animate-fade" style={{ display: 'flex', gap: 24, height: 'calc(100vh - 84px)', overflow: 'hidden' }}>
      
      {/* List sidebar */}
      <div style={{ width: 340, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>👥 Patient Directory</h2>
          <div className="search-bar" style={{ marginBottom: 0 }}>
            <span style={{ color: 'var(--text-muted)' }}>🔍</span>
            <input placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 8 }} className="custom-scroll">
          {loading ? <div className="loading-wrap"><div className="spinner" /></div> :
           filtered.map(p => (
            <div key={p._id}
              onClick={() => setSelectedPatient(p)}
              style={{
                background: selectedPatient?._id === p._id ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)',
                border: `1px solid ${selectedPatient?._id === p._id ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 12, padding: 14, cursor: 'pointer', transition: 'all 0.2s',
              }}
            >
              <div className="patient-row">
                <div className="avatar">{p.name.charAt(0)}</div>
                <div className="patient-info">
                  <div className="name">{p.name}</div>
                  <div className="sub">{p.phone} • {p.bloodGroup || 'N/A'}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail view */}
      <div style={{ flex: 1, overflowY: 'auto' }} className="card">
        {selectedPatient ? (
          <div className="animate-slide">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32, borderBottom: '1px solid var(--border-light)', paddingBottom: 24 }}>
              <div className="avatar avatar-lg" style={{ width: 80, height: 80, fontSize: 32 }}>{selectedPatient.name.charAt(0)}</div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{selectedPatient.name}</h2>
                <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Registered {new Date(selectedPatient.createdAt).toLocaleDateString()}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <span className="badge badge-completed">Age: {selectedPatient.age}</span>
                  <span className="badge badge-pending">Blood: {selectedPatient.bloodGroup || 'N/A'}</span>
                  <span className="badge badge-resolved">{selectedPatient.gender}</span>
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>Contact Info</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                  <div><span style={{ color: 'var(--text-muted)', display: 'inline-block', width: 80 }}>Phone:</span> {selectedPatient.phone}</div>
                  <div><span style={{ color: 'var(--text-muted)', display: 'inline-block', width: 80 }}>Email:</span> {selectedPatient.email}</div>
                  <div><span style={{ color: 'var(--text-muted)', display: 'inline-block', width: 80 }}>Address:</span> {selectedPatient.address || '—'}</div>
                </div>

                <h3 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 12px', color: 'var(--text-secondary)' }}>Emergency Contact</h3>
                {selectedPatient.emergencyContact?.name ? (
                  <div style={{ background: 'var(--bg-darker)', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{selectedPatient.emergencyContact.name} ({selectedPatient.emergencyContact.relation})</div>
                    <div style={{ color: 'var(--primary)', fontSize: 13, marginTop: 4, fontWeight: 500 }}>📞 {selectedPatient.emergencyContact.phone}</div>
                  </div>
                ) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No emergency contact provided</div>}
              </div>

              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>Medical Profile</h3>
                <div style={{ background: 'var(--bg-darker)', padding: 16, borderRadius: 12, border: '1px solid var(--border)', marginBottom: 20 }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 6, fontWeight: 600, textTransform: 'uppercase' }}>Known Conditions</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedPatient.medicalHistory?.length ? selectedPatient.medicalHistory.map(c => <span key={c} className="badge badge-pending">{c}</span>) : 'None reported'}
                  </div>
                  
                  <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 16, marginBottom: 6, fontWeight: 600, textTransform: 'uppercase' }}>Allergies</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedPatient.allergies?.length ? selectedPatient.allergies.map(a => <span key={a} className="badge badge-cancelled">{a}</span>) : 'None reported'}
                  </div>
                </div>

                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>Current Medications</h3>
                {selectedPatient.medications?.length ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedPatient.medications.map((m, i) => (
                      <div key={i} style={{ padding: '10px 14px', background: 'var(--bg-darker)', borderRadius: 8, border: '1px solid var(--border)' }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>💊 {m.name} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({m.dosage})</span></div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{m.frequency} • {m.timing}</div>
                      </div>
                    ))}
                  </div>
                ) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No current medications on file</div>}
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="icon">👥</div>
            <p>Select a patient from the directory to view complete medical profile.</p>
          </div>
        )}
      </div>
      
    </div>
  );
}
