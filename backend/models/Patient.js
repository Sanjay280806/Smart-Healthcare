const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: String,
  dosage: String,
  frequency: String,
  timing: String,
});

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  phone: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  address: { type: String },
  bloodGroup: { type: String },
  profileImage: { type: String, default: '' },
  medicalHistory: [String],
  allergies: [String],
  medications: [medicationSchema],
  emergencyContact: {
    name: String,
    phone: String,
    relation: String,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Patient', patientSchema);
