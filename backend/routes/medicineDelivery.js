const express = require('express');
const router = express.Router();
const MedicineDelivery = require('../models/MedicineDelivery');

router.post('/', async (req, res) => {
  try {
    const delivery = new MedicineDelivery(req.body);
    await delivery.save();
    res.status(201).json({ message: 'Medicine delivery requested', delivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const deliveries = await MedicineDelivery.find().sort({ requestedAt: -1 }).populate('patientId', 'name phone address');
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/patient/:patientId', async (req, res) => {
  try {
    const deliveries = await MedicineDelivery.find({ patientId: req.params.patientId }).sort({ requestedAt: -1 });
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const delivery = await MedicineDelivery.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(delivery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
