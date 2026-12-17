
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent
} = require("../controllers/eventController");

const { protect } = require("../middleware/authMiddleware");

// All event routes require authentication
router.use(protect);

// Create a security event
router.post("/", createEvent);

// Get all security events
router.get("/", getAllEvents);

// Get a specific security event
router.get("/:id", getEventById);

// Update a security event
router.put("/:id", updateEvent);

// Delete a security event
router.delete("/:id", deleteEvent);

module.exports = router;
