import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getEmergencies } from '../api';
import { useAuth } from './AuthContext';

const EmergencyContext = createContext();

export function EmergencyProvider({ children }) {
  const { admin } = useAuth();
  const [emergencies, setEmergencies] = useState([]);
  const [newEmergency, setNewEmergency] = useState(null);
  const [acknowledgedIds, setAcknowledgedIds] = useState(new Set());

  const fetchEmergencies = useCallback(async () => {
    if (!admin) return;
    try {
      const res = await getEmergencies();
      const allEmergencies = res.data;
      setEmergencies(allEmergencies);

      // Find the most recent active emergency that hasn't been acknowledged
      const latestActive = allEmergencies
        .filter(e => e.status === 'Active' && !acknowledgedIds.has(e._id))
        .sort((a, b) => new Date(b.triggeredAt) - new Date(a.triggeredAt))[0];

      if (latestActive) {
        setNewEmergency(latestActive);
      } else {
        setNewEmergency(null);
      }
    } catch (error) {
      console.error('Failed to fetch emergencies:', error);
    }
  }, [admin, acknowledgedIds]);

  useEffect(() => {
    if (admin) {
      fetchEmergencies();
      const interval = setInterval(fetchEmergencies, 10000); // 10s polling
      return () => clearInterval(interval);
    } else {
      setEmergencies([]);
      setNewEmergency(null);
    }
  }, [admin, fetchEmergencies]);

  const acknowledgeEmergency = (id) => {
    setAcknowledgedIds(prev => new Set([...prev, id]));
    if (newEmergency?._id === id) {
      setNewEmergency(null);
    }
  };

  return (
    <EmergencyContext.Provider value={{ 
      emergencies, 
      setEmergencies,
      newEmergency, 
      acknowledgeEmergency, 
      fetchEmergencies,
      activeCount: emergencies.filter(e => e.status === 'Active').length
    }}>
      {children}
    </EmergencyContext.Provider>
  );
}

export const useEmergency = () => useContext(EmergencyContext);
