
const express = require("express");
const router = express.Router();

// Import audit controller functions
const {
  getAllAuditLogs,
  getAuditLogById
} = require("../controllers/auditController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");

// Protect all audit log routes
router.use(protect);

// Get all audit logs with filtering and pagination
router.get("/", getAllAuditLogs);

// Get a specific audit log by ID
router.get("/:id", getAuditLogById);

module.exports = router;
