const mongoose = require("mongoose");

const connectDB = async () => {
  // Support multiple env vars and a sensible local default for MongoDB Compass
  // Prefer an explicitly set Compass/local URI over a generic MONGO_URI
  const uri = process.env.MONGO_URI_COMPASS || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/careconnect";

  try {
    // For recent Mongoose versions, connection options are usually not required
    // If you need custom options, add them here.
    await mongoose.connect(uri);

    console.log(`✅ MongoDB Connected Successfully (${uri.includes("127.0.0.1") ? "local" : "remote"})`);
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    console.error("Hint: If you're using MongoDB Compass, set `MONGO_URI_COMPASS` in your `.env` to the connection string shown by Compass, or run a local mongod instance and use `mongodb://127.0.0.1:27017/<db>`.");
    console.error("Also verify username/password and network access (IP whitelist) for hosted MongoDB clusters.");
    // Do not exit the process here to allow diagnostics and other dev flows; routes that require DB will error until connection is fixed.
  }
};

module.exports = connectDB;
