
const express = require("express");
const router = express.Router();

// Import analytics controller functions
const {
  getDashboardStats,
  getEventAnalytics,
  getThreatAnalytics
} = require("../controllers/analyticsController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");

// Protect all analytics routes
router.use(protect);

// Get overall dashboard statistics
router.get("/dashboard", getDashboardStats);

// Get security event analytics
router.get("/events", getEventAnalytics);

// Get threat and alert analytics
router.get("/threats", getThreatAnalytics);

module.exports = router;
