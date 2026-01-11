const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Volunteer = require("../models/Volunteer");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const { authenticateToken, adminOnly } = require("../middleware/auth");

const upload = multer({ dest: "uploads/", limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

router.post("/register-user", async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !phone) return res.status(400).json({ error: "Missing required fields: name, phone" });

    const user = new User(req.body);
    await user.save();
    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to register user" });
  }
});

router.post("/register-volunteer", upload.single("idProof"), async (req, res) => {
  try {
    const { name, phone, age, gender } = req.body;
    if (!name || !phone) return res.status(400).json({ error: "Missing required fields: name, phone" });

    const volunteerData = {
      name,
      phone,
      age: age ? Number(age) : undefined,
      gender: gender || undefined,
      status: "pending",
      trustScore: 0
    };

    if (req.file && req.file.filename) {
      volunteerData.idProof = req.file.filename;
    }

    const volunteer = new Volunteer(volunteerData);
    await volunteer.save();
    res.json({ message: "Volunteer submitted for admin approval" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit volunteer" });
  }
});

// Admin login - create a token for admin users
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    // Only allow admins to login here for admin panel
    if (user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
