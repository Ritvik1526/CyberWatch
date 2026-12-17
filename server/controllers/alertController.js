
const Alert = require("../models/Alert");
const SecurityEvent = require("../models/SecurityEvent");
const Incident = require("../models/Incident");
const createAuditLog = require("../services/auditService");

// Create a new threat alert
const createAlert = async (req, res) => {
  try {
    const {
      title,
      description,
      sourceIP,
      alertType,
      severity,
      relatedEvent
    } = req.body;

    if (!title || !description || !sourceIP || !alertType) {
      return res.status(400).json({
        success: false,
        message: "Title, description, source IP and alert type are required."
      });
    }

    // Verify related security event if provided
    if (relatedEvent) {
      const event = await SecurityEvent.findById(relatedEvent);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Related security event not found."
        });
      }
    }

    const alert = await Alert.create({
      title,
      description,
      sourceIP,
      alertType,
      severity,
      relatedEvent: relatedEvent || null,
      createdBy: req.user._id
    });
    await createAuditLog({
  user: req.user._id,
  action: "CREATE_ALERT",
  category: "Alert",
  description: `Created threat alert: ${alert.title}`,
  ipAddress: req.ip,
  resourceType: "Alert",
  resourceId: alert._id.toString(),
  status: "Success"
});

    res.status(201).json({
      success: true,
      message: "Alert created successfully.",
      alert
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get all threat alerts
const getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("createdBy", "name email")
      .populate("relatedEvent")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get a specific alert by ID
const getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("relatedEvent");

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found."
      });
    }

    res.status(200).json({
      success: true,
      alert
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update an existing alert
const updateAlert = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "sourceIP",
      "alertType",
      "severity",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    )
      .populate("createdBy", "name email")
      .populate("relatedEvent");

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found."
      });
    }
    await createAuditLog({
  user: req.user._id,
  action: "UPDATE_ALERT",
  category: "Alert",
  description: `Updated threat alert: ${alert.title}`,
  ipAddress: req.ip,
  resourceType: "Alert",
  resourceId: alert._id.toString(),
  status: "Success"
});


    res.status(200).json({
      success: true,
      message: "Alert updated successfully.",
      alert
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Delete an alert
const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found."
      });
    }

    await createAuditLog({
  user: req.user._id,
  action: "DELETE_ALERT",
  category: "Alert",
  description: `Deleted threat alert: ${alert.title}`,
  ipAddress: req.ip,
  resourceType: "Alert",
  resourceId: alert._id.toString(),
  status: "Success"
});

    res.status(200).json({
      success: true,
      message: "Alert deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Convert an alert into an incident
const convertAlertToIncident = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found."
      });
    }

    // Prevent duplicate incident conversion
    const existingIncident = await Incident.findOne({
      relatedAlerts: alert._id
    });

    if (existingIncident) {
      return res.status(409).json({
        success: false,
        message: "This alert has already been converted into an incident.",
        incident: existingIncident
      });
    }

    // Create incident using alert details
    const incident = await Incident.create({
      title: alert.title,
      description: alert.description,
      severity: alert.severity,
      status: "Open",
      createdBy: req.user._id,
      relatedAlerts: [alert._id],
      relatedEvents: alert.relatedEvent
        ? [alert.relatedEvent]
        : []
    });

    await createAuditLog({
  user: req.user._id,
  action: "CONVERT_ALERT_TO_INCIDENT",
  category: "Incident",
  description: `Converted alert "${alert.title}" into an incident`,
  ipAddress: req.ip,
  resourceType: "Incident",
  resourceId: incident._id.toString(),
  status: "Success"
});

    res.status(201).json({
      success: true,
      message: "Alert successfully converted into an incident.",
      incident
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Export all controller functions
module.exports = {
  createAlert,
  getAllAlerts,
  getAlertById,
  updateAlert,
  deleteAlert,
  convertAlertToIncident
};
