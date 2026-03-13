import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EmergencyProvider } from './context/EmergencyContext';

// User pages
import AuthPage from './pages/user/AuthPage';
import UserDashboard from './pages/user/UserDashboard';
import BookAppointment from './pages/user/BookAppointment';
import MedicalTests from './pages/user/MedicalTests';
import EmergencyPage from './pages/user/EmergencyPage';
import MedicineDelivery from './pages/user/MedicineDelivery';
import RemindersPage from './pages/user/RemindersPage';
import ProfilePage from './pages/user/ProfilePage';

// Hospital pages
import HospitalLogin from './pages/hospital/HospitalLogin';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import HospitalAppointments from './pages/hospital/HospitalAppointments';
import HospitalPatients from './pages/hospital/HospitalPatients';
import HospitalDiagnostics from './pages/hospital/HospitalDiagnostics';
import HospitalReports from './pages/hospital/HospitalReports';

import UserLayout from './components/UserLayout';
import HospitalLayout from './components/HospitalLayout';

import './index.css';

const UserRoute = ({ element }) => {
  const { patient } = useAuth();
  return patient ? element : <Navigate to="/login" />;
};

const AdminRoute = ({ element }) => {
  const { admin } = useAuth();
  return admin ? element : <Navigate to="/hospital/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/login" element={<AuthPage />} />
      <Route path="/" element={<Navigate to="/login" />} />

      {/* User routes */}
      <Route path="/user" element={<UserLayout />}>
        <Route index element={<UserRoute element={<UserDashboard />} />} />
        <Route path="appointments" element={<UserRoute element={<BookAppointment />} />} />
        <Route path="tests" element={<UserRoute element={<MedicalTests />} />} />
        <Route path="emergency" element={<UserRoute element={<EmergencyPage />} />} />
        <Route path="delivery" element={<UserRoute element={<MedicineDelivery />} />} />
        <Route path="reminders" element={<UserRoute element={<RemindersPage />} />} />
        <Route path="profile" element={<UserRoute element={<ProfilePage />} />} />
      </Route>

      {/* Hospital routes */}
      <Route path="/hospital/login" element={<HospitalLogin />} />
      <Route path="/hospital" element={<AdminRoute element={
        <EmergencyProvider>
          <HospitalLayout />
        </EmergencyProvider>
      } />}>
        <Route index element={<HospitalDashboard />} />
        <Route path="appointments" element={<HospitalAppointments />} />
        <Route path="patients" element={<HospitalPatients />} />
        <Route path="diagnostics" element={<HospitalDiagnostics />} />
        <Route path="reports" element={<HospitalReports />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid #2d3f55',
              borderRadius: '12px',
              fontSize: '14px',
            },
            duration: 3500,
          }}
        />
      </Router>
    </AuthProvider>
  );
}
