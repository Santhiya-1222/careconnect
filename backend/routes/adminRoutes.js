const express = require("express");
const router = express.Router();
const Volunteer = require("../models/Volunteer");
const User = require("../models/User");
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { parse } = require('csv-parse/sync');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Return list of pending volunteers
router.get("/pending-volunteers", async (req, res) => {
  const data = await Volunteer.find({ status: "pending" });
  res.json(data);
});

// Basic admin stats: total users, pending volunteers, active requests (placeholder)
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingVolunteers = await Volunteer.countDocuments({ status: "pending" });

    // If you add a Request model later, replace this placeholder.
    const activeRequests = 0;

    res.json({ totalUsers, pendingVolunteers, activeRequests });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.post("/approve/:id", async (req, res) => {
  await Volunteer.findByIdAndUpdate(req.params.id, {
    status: "approved",
    trustScore: 10
  });
  res.json({ message: "Volunteer approved" });
});

// CSV import for users (admin only)
router.post('/import-users', authenticateToken, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) return res.status(400).json({ error: 'Missing CSV file' });
    const text = req.file.buffer.toString('utf8');
    const records = parse(text, { columns: true, skip_empty_lines: true });

    const users = records.map(r => ({
      name: r.name || '',
      email: r.email || undefined,
      phone: r.phone || '',
      address: r.address || '',
      gender: r.gender || undefined,
      age: r.age ? Number(r.age) : undefined,
      role: 'user'
    }));

    // Insert many but ignore duplicates on unique email using upsert-like behavior
    const ops = users.map(u => ({ updateOne: { filter: { email: u.email || (u.phone + '__' + u.name) }, update: { $set: u }, upsert: true } }));
    if (ops.length) await User.bulkWrite(ops);

    res.json({ message: `Imported ${users.length} rows` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to import CSV' });
  }
});

module.exports = router;
