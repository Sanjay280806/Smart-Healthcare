import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginAdmin } from '../../api';
import toast from 'react-hot-toast';

export default function HospitalLogin() {
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState({ email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginAdmin(data);
      adminLogin(res.data.admin);
      toast.success('Admin access granted.');
      navigate('/hospital');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Access denied');
    }
    setLoading(false);
  };

  return (
    <div className="hospital-theme auth-page" style={{ background: 'var(--bg-dark)' }}>
      <div className="auth-box animate-slide" style={{ borderTop: '4px solid var(--primary)' }}>
        <div className="auth-logo" style={{ marginBottom: 24 }}>
          <div className="logo-badge" style={{ borderRadius: '12px' }}>🏥</div>
          <h1 style={{ color: 'var(--text-primary)' }}>Hospital Portal</h1>
          <p>Authorized Personnel Only</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="admin@hospital.com" required
              value={data.email} onChange={e => setData({...data, email: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" required
              value={data.password} onChange={e => setData({...data, password: e.target.value})} />
          </div>
          <button className="btn btn-primary w-full btn-lg mt-4" type="submit" disabled={loading}>
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
