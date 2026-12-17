
const Incident = require("../models/Incident");
const Alert = require("../models/Alert");
const SecurityEvent = require("../models/SecurityEvent");
const User = require("../models/User");
const createAuditLog = require("../services/auditService");

// Create a new incident
const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      severity,
      relatedAlerts,
      relatedEvents
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required."
      });
    }

    // Verify related alerts exist
    if (relatedAlerts && relatedAlerts.length > 0) {
      const alerts = await Alert.find({
        _id: { $in: relatedAlerts }
      });

      if (alerts.length !== relatedAlerts.length) {
        return res.status(400).json({
          success: false,
          message: "One or more related alerts were not found."
        });
      }
    }

    // Verify related events exist
    if (relatedEvents && relatedEvents.length > 0) {
      const events = await SecurityEvent.find({
        _id: { $in: relatedEvents }
      });

      if (events.length !== relatedEvents.length) {
        return res.status(400).json({
          success: false,
          message: "One or more related events were not found."
        });
      }
    }

    const incident = await Incident.create({
      title,
      description,
      severity,
      relatedAlerts: relatedAlerts || [],
      relatedEvents: relatedEvents || [],
      createdBy: req.user._id
    });

    await createAuditLog({
  user: req.user._id,
  action: "CREATE_INCIDENT",
  category: "Incident",
  description: `Created incident: ${incident.title}`,
  ipAddress: req.ip,
  resourceType: "Incident",
  resourceId: incident._id.toString(),
  status: "Success"
});

    res.status(201).json({
      success: true,
      message: "Incident created successfully.",
      incident
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all incidents
const getAllIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("relatedAlerts")
      .populate("relatedEvents")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      incidents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get one incident by ID
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("relatedAlerts")
      .populate("relatedEvents");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }

    await createAuditLog({
  user: req.user._id,
  action: "UPDATE_INCIDENT",
  category: "Incident",
  description: `Updated incident: ${incident.title}`,
  ipAddress: req.ip,
  resourceType: "Incident",
  resourceId: incident._id.toString(),
  status: "Success"
});

    res.status(200).json({
      success: true,
      incident
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update incident details and status
const updateIncident = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "resolution"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    )
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident updated successfully.",
      incident
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Assign incident to an analyst
const assignIncident = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({
        success: false,
        message: "Analyst ID is required."
      });
    }

    const user = await User.findById(assignedTo);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Analyst not found."
      });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { assignedTo },
      { new: true, runValidators: true }
    )
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }
    await createAuditLog({
  user: req.user._id,
  action: "ASSIGN_INCIDENT",
  category: "Incident",
  description: `Assigned incident "${incident.title}" to ${incident.assignedTo.name}`,
  ipAddress: req.ip,
  resourceType: "Incident",
  resourceId: incident._id.toString(),
  status: "Success"
});

    res.status(200).json({
      success: true,
      message: "Incident assigned successfully.",
      incident
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete an incident
const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createIncident,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  assignIncident,
  deleteIncident
};
