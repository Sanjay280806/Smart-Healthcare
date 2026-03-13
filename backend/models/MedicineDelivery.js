const mongoose = require('mongoose');

const medicineDeliverySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  patientName: { type: String, required: true },
  medicines: [String],
  deliveryAddress: { type: String, required: true },
  phone: { type: String },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'], default: 'Pending' },
  requestedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('MedicineDelivery', medicineDeliverySchema);
