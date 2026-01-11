const mongoose = require("mongoose");

const VolunteerSchema = new mongoose.Schema({
  name: String,
  phone: String,
  age: Number,
  gender: String,
  idProof: String,
  status: { type: String, default: "pending" },
  trustScore: { type: Number, default: 0 }
});

module.exports = mongoose.model("Volunteer", VolunteerSchema);
