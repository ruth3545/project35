const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// Execute code endpoint (placeholder - actual execution happens on client with Chaquopy)
router.post('/execute', authMiddleware, async (req, res) => {
  try {
    const { code, language } = req.body;

    // In production, you might want to validate/log code execution here
    // For now, code execution happens locally on Android via Chaquopy

    res.json({
      success: true,
      message: 'Code execution request received. Executed locally on device.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
