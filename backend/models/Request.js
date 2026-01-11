const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  name: String,
  phone: String,
  address: String,
  description: String,
  status: { type: String, enum: ['open','fulfilled','closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Request', RequestSchema);