
const express = require("express");
const router = express.Router();

const {
  createAlert,
  getAllAlerts,
  getAlertById,
  updateAlert,
  deleteAlert
} = require("../controllers/alertController");

const { protect } = require("../middleware/authMiddleware");

// All alert routes require authentication
router.use(protect);

// Create a threat alert
router.post("/", createAlert);

// Get all threat alerts
router.get("/", getAllAlerts);

// Get a specific threat alert
router.get("/:id", getAlertById);

// Update a threat alert
router.put("/:id", updateAlert);

// Delete a threat alert
router.delete("/:id", deleteAlert);

module.exports = router;
