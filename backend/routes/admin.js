const express = require('express');
const router = express.Router();

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check against env variables
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      // Send back a mock admin object
      res.json({
        message: 'Admin login successful',
        admin: {
          id: 'admin_1',
          name: 'Hospital Administrator',
          email: process.env.ADMIN_EMAIL,
          role: 'admin'
        }
      });
    } else {
      res.status(401).json({ error: 'Invalid admin credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
