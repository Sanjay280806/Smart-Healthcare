const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');

const NEARBY_HOSPITALS = [
  'City General Hospital',
  'Apollo Medical Center',
  'St. Mary\'s Hospital',
  'LifeCare Emergency Unit',
];

router.post('/', async (req, res) => {
  try {
    const emergency = new Emergency({
      ...req.body,
      hospitalsNotified: NEARBY_HOSPITALS,
      status: 'Active',
    });
    await emergency.save();
    res.status(201).json({
      message: 'Emergency alert sent! Nearby hospitals have been notified.',
      emergency,
      hospitalsNotified: NEARBY_HOSPITALS,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const emergencies = await Emergency.find().sort({ triggeredAt: -1 }).populate('patientId', 'name phone bloodGroup');
    res.json(emergencies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const e = await Emergency.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(e);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
