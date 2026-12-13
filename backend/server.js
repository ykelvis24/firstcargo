
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/database");
const authRoutes = require("./routes/auth");
const shipmentRoutes = require("./routes/shipments");
const contactRoutes = require("./routes/contact");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/contact", contactRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "First Cargo Backend is running!",
        status: "Online"
    });
});

// Database connection test
app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Successfully connected to First Cargo database!",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        console.error("Database test failed:", error.message);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`First Cargo server running on port ${PORT}`);
});
