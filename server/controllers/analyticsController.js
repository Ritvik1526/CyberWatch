
const SecurityEvent = require("../models/SecurityEvent");
const Alert = require("../models/Alert");
const Incident = require("../models/Incident");

// Get overall dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalEvents,
      totalAlerts,
      totalIncidents,
      openIncidents,
      criticalAlerts,
      resolvedIncidents
    ] = await Promise.all([
      SecurityEvent.countDocuments(),
      Alert.countDocuments(),
      Incident.countDocuments(),
      Incident.countDocuments({
        status: { $in: ["Open", "Investigating"] }
      }),
      Alert.countDocuments({
        severity: "Critical",
        status: { $ne: "Resolved" }
      }),
      Incident.countDocuments({
        status: "Resolved"
      })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalEvents,
        totalAlerts,
        totalIncidents,
        openIncidents,
        criticalAlerts,
        resolvedIncidents
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get security event statistics
const getEventAnalytics = async (req, res) => {
  try {
    const eventsBySeverity = await SecurityEvent.aggregate([
      {
        $group: {
          _id: "$severity",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          severity: "$_id",
          count: 1
        }
      }
    ]);

    const eventsByProtocol = await SecurityEvent.aggregate([
      {
        $group: {
          _id: "$protocol",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          protocol: "$_id",
          count: 1
        }
      }
    ]);

    const recentEvents = await SecurityEvent.find()
      .sort({ timestamp: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      analytics: {
        eventsBySeverity,
        eventsByProtocol,
        recentEvents
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get threat and alert statistics
const getThreatAnalytics = async (req, res) => {
  try {
    const threatsBySeverity = await Alert.aggregate([
      {
        $group: {
          _id: "$severity",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          severity: "$_id",
          count: 1
        }
      }
    ]);

    const threatsByStatus = await Alert.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1
        }
      }
    ]);

    const recentThreats = await Alert.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      analytics: {
        threatsBySeverity,
        threatsByStatus,
        recentThreats
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getDashboardStats,
  getEventAnalytics,
  getThreatAnalytics
};
