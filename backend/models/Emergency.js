const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  patientName: { type: String },
  phone: { type: String },
  bloodGroup: { type: String },
  location: {
    lat: Number,
    lng: Number,
    address: String,
  },
  description: { type: String, default: 'Emergency alert triggered by patient' },
  hospitalsNotified: [String],
  status: { type: String, enum: ['Active', 'Responded', 'Resolved'], default: 'Active' },
  triggeredAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Emergency', emergencySchema);
