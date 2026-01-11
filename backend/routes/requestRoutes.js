const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Create a help request (public)
router.post('/', async (req, res) => {
  try {
    const { name, phone, address, description } = req.body;
    if (!name || !phone || !description) return res.status(400).json({ error: 'Missing required fields: name, phone, description' });
    const r = new Request({ name, phone, address, description });
    await r.save();
    res.json({ message: 'Request submitted', id: r._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit request' });
  }
});

// List open requests (public)
router.get('/', async (req, res) => {
  const data = await Request.find({ status: 'open' }).sort({ createdAt: -1 });
  res.json(data);
});

// Admin: list all requests
router.get('/all', authenticateToken, adminOnly, async (req, res) => {
  const data = await Request.find().sort({ createdAt: -1 });
  res.json(data);
});

// Admin: update status (e.g., close/fulfill)
router.post('/status/:id', authenticateToken, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!['open','fulfilled','closed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  await Request.findByIdAndUpdate(req.params.id, { status });
  res.json({ message: 'Status updated' });
});

module.exports = router;