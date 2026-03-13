import { useEmergency } from '../context/EmergencyContext';
import { useNavigate } from 'react-router-dom';

export default function EmergencyPopup() {
  const { newEmergency, acknowledgeEmergency } = useEmergency();
  const navigate = useNavigate();

  if (!newEmergency) return null;

  return (
    <div className="emergency-popup-overlay">
      <div className="emergency-popup card animate-slide-up">
        <div className="emergency-popup-header">
          <div className="emergency-icon animate-pulse">🚨</div>
          <div className="emergency-title">
            <h3>CRITICAL EMERGENCY</h3>
            <p>Active SOS Alert Triggered</p>
          </div>
          <button className="close-btn" onClick={() => acknowledgeEmergency(newEmergency._id)}>✕</button>
        </div>

        <div className="emergency-popup-body">
          <div className="patient-info">
            <span className="label">Patient Name</span>
            <span className="value">{newEmergency.patientName}</span>
          </div>
          
          <div className="emergency-grid">
            <div className="info-item">
              <span className="label">📍 Location</span>
              <span className="value">{newEmergency.location?.address || 'GPS coordinates available'}</span>
            </div>
            <div className="info-item">
              <span className="label">📞 Phone</span>
              <span className="value">{newEmergency.phone}</span>
            </div>
            <div className="info-item">
              <span className="label">🩸 Blood Group</span>
              <span className="value danger-text">{newEmergency.bloodGroup}</span>
            </div>
            <div className="info-item">
              <span className="label">🕒 Time</span>
              <span className="value">{new Date(newEmergency.triggeredAt).toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="situation-box">
            <span className="label">Situation Description</span>
            <p>{newEmergency.description}</p>
          </div>
        </div>

        <div className="emergency-popup-footer">
          <button 
            className="btn btn-secondary" 
            onClick={() => acknowledgeEmergency(newEmergency._id)}
          >
            Dismiss
          </button>
          <button 
            className="btn btn-danger"
            onClick={() => {
              acknowledgeEmergency(newEmergency._id);
              navigate('/hospital/reports');
            }}
          >
            Go to Reports
          </button>
        </div>
      </div>

      <style jsx>{`
        .emergency-popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 20px;
        }

        .emergency-popup {
          width: 100%;
          max-width: 500px;
          border: 2px solid var(--danger);
          box-shadow: 0 25px 50px -12px rgba(220, 38, 38, 0.5);
          padding: 0;
          overflow: hidden;
        }

        .emergency-popup-header {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          padding: 20px;
          color: white;
          display: flex;
          align-items: center;
          gap: 15px;
          position: relative;
        }

        .emergency-icon {
          font-size: 40px;
        }

        .emergency-title h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .emergency-title p {
          margin: 0;
          font-size: 13px;
          opacity: 0.9;
        }

        .close-btn {
          position: absolute;
          top: 15px;
          right: 15px;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 0.2s;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .emergency-popup-body {
          padding: 24px;
        }

        .patient-info {
          margin-bottom: 20px;
          border-bottom: 1px solid var(--border);
          padding-bottom: 15px;
        }

        .label {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          color: var(--text-muted);
          font-weight: 700;
          margin-bottom: 4px;
        }

        .value {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .danger-text {
          color: var(--danger);
        }

        .emergency-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .info-item .value {
          font-size: 14px;
        }

        .situation-box {
          background: var(--bg-darker);
          padding: 12px;
          border-radius: 8px;
          border: 1px solid var(--border);
        }

        .situation-box p {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
        }

        .emergency-popup-footer {
          padding: 16px 24px;
          background: var(--bg-darker);
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .btn {
          padding: 10px 20px;
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
          border: none;
          font-size: 14px;
          transition: 0.2s;
        }

        .btn-secondary {
          background: var(--border);
          color: var(--text-primary);
        }

        .btn-danger {
          background: var(--danger);
          color: white;
        }

        .btn:hover {
          transform: translateY(-1px);
          filter: brightness(1.1);
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}
