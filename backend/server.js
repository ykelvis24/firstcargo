const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 5000;
const authRoutes = require("./routes/auth");
const shipmentRoutes = require("./routes/shipments");

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/auth", authRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "First Cargo Backend is running successfully!",
    status: "Online",
  });
});

// Database connection test
app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Successfully connected to Supabase!",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("FULL DATABASE ERROR:", error);
    console.error("DATABASE_URL exists:", !!process.env.DATABASE_URL);
    console.error(
      "DATABASE_URL starts correctly:",
      process.env.DATABASE_URL?.startsWith("postgresql://"),
    );

    res.status(500).json({
      message: "Database connection failed.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`First Cargo server running on port ${PORT}`);
});
