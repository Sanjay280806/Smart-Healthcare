import { useState, useEffect } from 'react';
import { getMedicalTests, updateMedicalTest } from '../../api';
import toast from 'react-hot-toast';

export default function HospitalDiagnostics() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchTests = async () => {
    try {
      const res = await getMedicalTests();
      setTests(res.data);
    } catch {
      toast.error('Failed to load diagnostics');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTests();
    const interval = setInterval(fetchTests, 15000); // 15s polling
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateMedicalTest(id, { status });
      toast.success('Test status updated');
      setTests(tests.map(t => t._id === id ? { ...t, status } : t));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = tests.filter(t => 
    t.patientName.toLowerCase().includes(search.toLowerCase()) ||
    t.testType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page animate-fade">
      <div className="page-header flex-between">
        <div>
          <h2>🔬 Diagnostics Lab</h2>
          <p>Manage medical test bookings (X-Ray, MRI, Blood Tests)</p>
        </div>
      </div>

      <div className="search-bar" style={{ maxWidth: 400 }}>
        <span style={{ color: 'var(--text-muted)' }}>🔍</span>
        <input placeholder="Search by patient or test type..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Test Type</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Results / Action</th>
            </tr>
          </thead>
          <tbody>
             {loading ? <tr><td colSpan="5" className="text-center" style={{ padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}/></td></tr> :
             filtered.length === 0 ? <tr><td colSpan="5" className="text-center" style={{ padding: 40, color: 'var(--text-muted)' }}>No test bookings found</td></tr> :
             filtered.map(t => (
              <tr key={t._id}>
                <td>
                  <div className="patient-row">
                    <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, background: 'rgba(16,185,129,0.2)' }}>
                      {t.patientName.charAt(0)}
                    </div>
                    <div className="patient-info">
                      <div className="name">{t.patientName}</div>
                      <div className="sub">{t.patientId?.phone || 'N/A'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{t.testType}</div>
                  {t.notes && <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 200, WebkitLineClamp: 1, overflow: 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical' }}>📝 {t.notes}</div>}
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{t.date}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.time}</div>
                </td>
                <td><span className={`badge badge-${t.status.toLowerCase()}`}>{t.status}</span></td>
                <td>
                  <select
                    className="form-select" style={{ width: 130, padding: '6px 10px', fontSize: 12 }}
                    value={t.status} onChange={(e) => handleStatusChange(t._id, e.target.value)}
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
