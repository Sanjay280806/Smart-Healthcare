import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginPatient, registerPatient } from '../../api';
import toast from 'react-hot-toast';

const medicalConditions = ['Diabetes', 'Hypertension', 'Heart Disease', 'Asthma', 'Arthritis', 'Kidney Disease', 'Cancer', 'Stroke', 'None'];
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    name: '', age: '', gender: 'Male', phone: '', email: '', password: '',
    address: '', bloodGroup: 'O+', medicalHistory: [], allergies: '',
    emergencyContact: { name: '', phone: '', relation: '' },
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginPatient(loginData);
      login(res.data.patient);
      toast.success(`Welcome back, ${res.data.patient.name}! 👋`);
      navigate('/user');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...regData,
        allergies: regData.allergies ? regData.allergies.split(',').map(s => s.trim()) : [],
      };
      const res = await registerPatient(payload);
      login(res.data.patient);
      toast.success('Account created! Welcome to MediAlert 🎉');
      navigate('/user');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    }
    setLoading(false);
  };

  const toggleCondition = (c) => {
    setRegData(prev => ({
      ...prev,
      medicalHistory: prev.medicalHistory.includes(c)
        ? prev.medicalHistory.filter(x => x !== c)
        : [...prev.medicalHistory, c]
    }));
  };

  return (
    <div className="patient-theme auth-page">
      <div className="glass-panel auth-box animate-slide">
        <div className="auth-logo">
          <div className="logo-badge">💊</div>
          <h1>MediAlert</h1>
          <p>Your Smart Healthcare Companion</p>
        </div>

        <div className="auth-tabs">
          <div className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Login</div>
          <div className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</div>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">📧 Email Address</label>
              <input className="form-input" type="email" placeholder="your@email.com" required
                value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">🔒 Password</label>
              <input className="form-input" type="password" placeholder="••••••••" required
                value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} />
            </div>
            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
              {loading ? '⏳ Signing in...' : '🔑 Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 4 }}>
            <div className="form-group">
              <label className="form-label">👤 Full Name</label>
              <input className="form-input" placeholder="Robert Johnson" required
                value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">🎂 Age</label>
                <input className="form-input" type="number" min="1" max="120" placeholder="65" required
                  value={regData.age} onChange={e => setRegData({...regData, age: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">👫 Gender</label>
                <select className="form-select" value={regData.gender} onChange={e => setRegData({...regData, gender: e.target.value})}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">📱 Phone</label>
                <input className="form-input" placeholder="+91 9876543210" required
                  value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">🩸 Blood Group</label>
                <select className="form-select" value={regData.bloodGroup} onChange={e => setRegData({...regData, bloodGroup: e.target.value})}>
                  {bloodGroups.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">📧 Email</label>
              <input className="form-input" type="email" placeholder="your@email.com" required
                value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">🔒 Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" required
                value={regData.password} onChange={e => setRegData({...regData, password: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">🏠 Address</label>
              <input className="form-input" placeholder="123, Street, City"
                value={regData.address} onChange={e => setRegData({...regData, address: e.target.value})} />
            </div>

            <div className="form-group">
              <label className="form-label">🏥 Medical History (select all that apply)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                {medicalConditions.map(c => (
                  <span
                    key={c}
                    onClick={() => toggleCondition(c)}
                    style={{
                      padding: '5px 12px', borderRadius: 100, fontSize: 12, cursor: 'pointer',
                      background: regData.medicalHistory.includes(c) ? 'var(--primary)' : 'var(--bg-darker)',
                      border: `1.5px solid ${regData.medicalHistory.includes(c) ? 'var(--primary)' : 'var(--border)'}`,
                      color: regData.medicalHistory.includes(c) ? '#fff' : 'var(--text-secondary)',
                      transition: 'all 0.2s'
                    }}
                  >{c}</span>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">💊 Allergies (comma separated)</label>
              <input className="form-input" placeholder="Penicillin, Pollen, Dust"
                value={regData.allergies} onChange={e => setRegData({...regData, allergies: e.target.value})} />
            </div>

            <div style={{ background: 'var(--bg-darker)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div className="form-label" style={{ marginBottom: 12 }}>🆘 Emergency Contact</div>
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <input className="form-input" placeholder="Contact name"
                    value={regData.emergencyContact.name}
                    onChange={e => setRegData({...regData, emergencyContact: {...regData.emergencyContact, name: e.target.value}})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <input className="form-input" placeholder="Phone number"
                    value={regData.emergencyContact.phone}
                    onChange={e => setRegData({...regData, emergencyContact: {...regData.emergencyContact, phone: e.target.value}})} />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 10, marginBottom: 0 }}>
                <input className="form-input" placeholder="Relation (Son, Daughter, Spouse...)"
                  value={regData.emergencyContact.relation}
                  onChange={e => setRegData({...regData, emergencyContact: {...regData.emergencyContact, relation: e.target.value}})} />
              </div>
            </div>

            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
              {loading ? '⏳ Creating account...' : '✅ Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
