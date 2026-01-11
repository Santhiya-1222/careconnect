const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Serve frontend static files (so front and backend are same origin)
const frontDir = path.join(__dirname, "..", "frontend");
app.use(express.static(frontDir));

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));

// Any other request should serve the frontend entry (SPA-friendly)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontDir, "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

