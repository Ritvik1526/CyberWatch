
const express = require("express");
const router = express.Router();

const {
  createIncident,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  assignIncident,
  deleteIncident
} = require("../controllers/incidentController");

const { protect } = require("../middleware/authMiddleware");

// Protect all incident routes
router.use(protect);

// Create an incident
router.post("/", createIncident);

// Get all incidents
router.get("/", getAllIncidents);

// Assign an incident to an analyst
router.patch("/:id/assign", assignIncident);

// Get a specific incident
router.get("/:id", getIncidentById);

// Update an incident
router.put("/:id", updateIncident);

// Delete an incident
router.delete("/:id", deleteIncident);

module.exports = router;
