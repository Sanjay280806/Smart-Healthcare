const mongoose = require('mongoose');

const medicalTestSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  patientName: { type: String, required: true },
  testType: { type: String, enum: ['X-Ray', 'MRI', 'CT Scan', 'Blood Test', 'Urine Test', 'ECG', 'Ultrasound'], required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('MedicalTest', medicalTestSchema);
