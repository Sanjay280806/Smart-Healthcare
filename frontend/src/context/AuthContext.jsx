import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [patient, setPatient] = useState(() => {
    const stored = localStorage.getItem('medialert_patient');
    return stored ? JSON.parse(stored) : null;
  });

  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('medialert_admin');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (patientData) => {
    setPatient(patientData);
    localStorage.setItem('medialert_patient', JSON.stringify(patientData));
  };

  const logout = () => {
    setPatient(null);
    localStorage.removeItem('medialert_patient');
  };

  const adminLogin = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem('medialert_admin', JSON.stringify(adminData));
  };

  const adminLogout = () => {
    setAdmin(null);
    localStorage.removeItem('medialert_admin');
  };

  return (
    <AuthContext.Provider value={{ patient, login, logout, admin, adminLogin, adminLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
