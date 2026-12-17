
const SecurityEvent = require("../models/SecurityEvent");
const createAuditLog = require("../services/auditService");

// Create a security event
const createEvent = async (req, res) => {
  try {
    const {
      eventType,
      sourceIP,
      destinationIP,
      protocol,
      severity,
      description,
      status
    } = req.body;

    if (!eventType || !sourceIP || !description) {
      return res.status(400).json({
        success: false,
        message: "Event type, source IP and description are required"
      });
    }

    const event = await SecurityEvent.create({
      eventType,
      sourceIP,
      destinationIP,
      protocol,
      severity,
      description,
      status,
      detectedBy: "CyberWatch"
    });

    await createAuditLog({
  user: req.user._id,
  action: "CREATE_EVENT",
  category: "Event",
  description: `Created security event: ${event.eventType}`,
  ipAddress: req.ip,
  resourceType: "SecurityEvent",
  resourceId: event._id.toString(),
  status: "Success"
});

    return res.status(201).json({
      success: true,
      message: "Security event created successfully",
      event
    });

  } catch (error) {
    console.error("Create Event Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create security event"
    });
  }
};

// Get all security events
const getAllEvents = async (req, res) => {
  try {
    const events = await SecurityEvent.find().sort({
      timestamp: -1
    });

    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });

  } catch (error) {
    console.error("Get Events Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve security events"
    });
  }
};

// Get a single security event
const getEventById = async (req, res) => {
  try {
    const event = await SecurityEvent.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Security event not found"
      });
    }

    return res.status(200).json({
      success: true,
      event
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid event ID"
    });
  }
};

// Update a security event
const updateEvent = async (req, res) => {
  try {
    const allowedFields = [
      "eventType",
      "sourceIP",
      "destinationIP",
      "protocol",
      "severity",
      "description",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const event = await SecurityEvent.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    await createAuditLog({
  user: req.user._id,
  action: "UPDATE_EVENT",
  category: "Event",
  description: `Updated security event: ${event.eventType}`,
  ipAddress: req.ip,
  resourceType: "SecurityEvent",
  resourceId: event._id.toString(),
  status: "Success"
});


    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Security event not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Security event updated successfully",
      event
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Unable to update security event"
    });
  }
};

// Delete a security event
const deleteEvent = async (req, res) => {
  try {
    const event = await SecurityEvent.findByIdAndDelete(
      req.params.id
    );

    await createAuditLog({
  user: req.user._id,
  action: "DELETE_EVENT",
  category: "Event",
  description: `Deleted security event: ${event.eventType}`,
  ipAddress: req.ip,
  resourceType: "SecurityEvent",
  resourceId: event._id.toString(),
  status: "Success"
});

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Security event not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Security event deleted successfully"
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid event ID"
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent
};
