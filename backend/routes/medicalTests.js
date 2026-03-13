const express = require('express');
const router = express.Router();
const MedicalTest = require('../models/MedicalTest');

router.post('/', async (req, res) => {
  try {
    const test = new MedicalTest(req.body);
    await test.save();
    res.status(201).json({ message: 'Medical test booked', test });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const tests = await MedicalTest.find().sort({ createdAt: -1 }).populate('patientId', 'name phone');
    res.json(tests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/patient/:patientId', async (req, res) => {
  try {
    const tests = await MedicalTest.find({ patientId: req.params.patientId }).sort({ createdAt: -1 });
    res.json(tests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const test = await MedicalTest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(test);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await MedicalTest.findByIdAndDelete(req.params.id);
    res.json({ message: 'Test booking deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
