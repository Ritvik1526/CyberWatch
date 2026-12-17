
require("dotenv").config();

// Import dependencies
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

// Import database connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const alertRoutes = require("./routes/alertRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const auditRoutes = require("./routes/auditRoutes");
const userRoutes = require("./routes/userRoutes");

// Import security middleware
const {
  generalLimiter,
  authLimiter
} = require("./middleware/rateLimitMiddleware");

// Import error middleware
const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

// Initialize Express application
const app = express();

// =====================================
// SECURITY AND REQUEST MIDDLEWARE
// =====================================

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json({ limit: "10kb" }));

app.use(morgan("dev"));

// Apply general rate limiting to API
app.use("/api", generalLimiter);


// =====================================
// HEALTH CHECK ROUTE
// =====================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CyberWatch API",
    status: "Server is running"
  });
});


// =====================================
// API ROUTES
// =====================================

// Authentication routes with stricter rate limiting
app.use("/api/auth", authLimiter, authRoutes);

// Security event routes
app.use("/api/events", eventRoutes);

// Threat alert routes
app.use("/api/alerts", alertRoutes);

// Incident management routes
app.use("/api/incidents", incidentRoutes);

// Analytics and dashboard routes
app.use("/api/analytics", analyticsRoutes);

// Audit log routes
app.use("/api/audit-logs", auditRoutes);

// User management routes
app.use("/api/users", userRoutes);


// =====================================
// ERROR HANDLING MIDDLEWARE
// =====================================

// Handle unknown routes
app.use(notFound);

// Centralized error handler
app.use(errorHandler);


// =====================================
// START SERVER
// =====================================

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("       CYBERWATCH BACKEND");
      console.log("-----------------------------------");
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log("MongoDB connection established");
      console.log("-----------------------------------");
    });

  } catch (error) {
    console.error("Startup error:", error.message);
    process.exit(1);
  }
};

startServer();
