const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const MedicalTest = require('../models/MedicalTest');
const Emergency = require('../models/Emergency');

router.get('/stats', async (req, res) => {
  try {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const totalPatients = await Patient.countDocuments();
    const todayAppointments = await Appointment.countDocuments({ date: todayStr });
    const activeCases = await Appointment.countDocuments({ status: { $in: ['Confirmed', 'Pending'] } });
    const pendingBookings = await Appointment.countDocuments({ status: 'Pending' });
    const activeEmergencies = await Emergency.countDocuments({ status: 'Active' });

    // Weekly patient report - last 7 days counts
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const appts = await Appointment.countDocuments({ date: dayStr });
      const tests = await MedicalTest.countDocuments({ date: dayStr });
      weeklyData.push({ day: dayLabel, appointments: appts, tests });
    }

    // Recent bookings (last 5)
    const recentAppointments = await Appointment.find().sort({ createdAt: -1 }).limit(5).populate('patientId', 'name');
    const recentTests = await MedicalTest.find().sort({ createdAt: -1 }).limit(5).populate('patientId', 'name');

    res.json({
      totalPatients,
      todayAppointments,
      activeCases,
      pendingBookings,
      activeEmergencies,
      weeklyData,
      recentAppointments,
      recentTests,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
