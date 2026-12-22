
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const pool = require("./config/db");

// Routes
const authRoutes = require("./routes/auth.routes");
const readingRoutes = require("./routes/reading.routes");
const bloodPressureRoutes = require("./routes/bloodPressure.routes");
const contextRoutes = require("./routes/context.routes");
const mealRoutes = require("./routes/meal.routes");
const activityRoutes = require("./routes/activity.routes");
const reportRoutes = require("./routes/report.routes");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();

// Security-related HTTP headers
app.use(helmet());

// Allow frontend requests during development
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

// Parse incoming requests
app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);

//bp routes
app.use("/api/blood-pressure", bloodPressureRoutes);

//context routes
app.use("/api/context", contextRoutes);

//meal logging routes
app.use("/api/meals", mealRoutes);

//activity logging routes
app.use("/api/activities", activityRoutes);

//report retrievel route
app.use("/api/reports", reportRoutes);

//analytics routes
app.use("/api/analytics", analyticsRoutes);

// Basic health-check endpoint
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        return res.status(200).json({
            success: true,
            message: "Sweety API and database are running"
        });

    } catch (error) {
        console.error("Health check failed:", error.message);

        return res.status(503).json({
            success: false,
            message: "Database connection unavailable"
        });
    }
});

module.exports = app;
