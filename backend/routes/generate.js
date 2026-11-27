const express = require('express');
const auth = require('../middleware/auth');
const Generation = require('../models/Generation');
const { generateArchitecture } = require('../services/architectureGenerator');

const router = express.Router();

// Backward-compatible generation endpoint
router.post('/', auth, async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ message: 'Prompt is required' });
  }

  try {
    const { architecture, aiMetadata } = await generateArchitecture(prompt);

    const newGeneration = new Generation({
      userId: req.user.id,
      prompt: prompt.trim(),
      architecture,
      aiMetadata: { generation: aiMetadata },
      version: '1.0',
    });
    await newGeneration.save();

    return res.json(architecture);
  } catch (err) {
    console.error('[GenerateRoute] Error:', err.message);
    const status = err.statusCode || 500;
    return res.status(status).json({
      message: status < 500 ? err.message : 'Error generating architecture. Please try again.',
    });
  }
});

// Backward-compatible history endpoint (supports both v1 and v2 records)
router.get('/history', auth, async (req, res) => {
  try {
    const history = await Generation.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(history);
  } catch (err) {
    console.error('[GenerateRoute] History error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
