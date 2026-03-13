import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

export const registerPatient = (data) => API.post('/patients/register', data);
export const loginPatient = (data) => API.post('/patients/login', data);
export const loginAdmin = (data) => API.post('/admin/login', data);
export const getPatient = (id) => API.get(`/patients/${id}`);
export const getAllPatients = () => API.get('/patients');
export const updatePatient = (id, data) => API.put(`/patients/${id}`, data);

export const bookAppointment = (data) => API.post('/appointments', data);
export const getAppointments = () => API.get('/appointments');
export const getPatientAppointments = (pid) => API.get(`/appointments/patient/${pid}`);
export const updateAppointment = (id, data) => API.patch(`/appointments/${id}`, data);
export const deleteAppointment = (id) => API.delete(`/appointments/${id}`);

export const bookMedicalTest = (data) => API.post('/medical-tests', data);
export const getMedicalTests = () => API.get('/medical-tests');
export const getPatientTests = (pid) => API.get(`/medical-tests/patient/${pid}`);
export const updateMedicalTest = (id, data) => API.patch(`/medical-tests/${id}`, data);
export const deleteMedicalTest = (id) => API.delete(`/medical-tests/${id}`);

export const requestMedicineDelivery = (data) => API.post('/medicine-delivery', data);
export const getMedicineDeliveries = () => API.get('/medicine-delivery');
export const getPatientDeliveries = (pid) => API.get(`/medicine-delivery/patient/${pid}`);
export const updateDelivery = (id, data) => API.patch(`/medicine-delivery/${id}`, data);

export const triggerEmergency = (data) => API.post('/emergency', data);
export const getEmergencies = () => API.get('/emergency');
export const updateEmergency = (id, data) => API.patch(`/emergency/${id}`, data);

export const setReminder = (data) => API.post('/reminders', data);
export const getPatientReminders = (pid) => API.get(`/reminders/patient/${pid}`);
export const updateReminder = (id, data) => API.patch(`/reminders/${id}`, data);
export const deleteReminder = (id) => API.delete(`/reminders/${id}`);

export const getDashboardStats = () => API.get('/dashboard/stats');

export default API;
