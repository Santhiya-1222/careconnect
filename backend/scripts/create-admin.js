require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/db');

async function run() {
  try {
    connectDB();
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || 'Administrator';

    if (!email || !password) {
      console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
      process.exit(1);
    }

    // Wait a bit for DB connect
    await new Promise(r => setTimeout(r, 1000));

    let existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      if (password) existing.password = password; // will be hashed on save
      await existing.save();
      console.log('Updated existing user to admin:', email);
      process.exit(0);
    }

    const admin = new User({ name, email, password, role: 'admin' });
    await admin.save();
    console.log('Admin user created:', email);
    process.exit(0);
  } catch (err) {
    console.error('Failed to create admin', err);
    process.exit(1);
  }
}

run();