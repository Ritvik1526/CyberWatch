
const AuditLog = require("../models/AuditLog");

// Get all audit logs
const getAllAuditLogs = async (req, res) => {
  try {
    const {
      category,
      status,
      action,
      limit = 50,
      page = 1
    } = req.query;

    // Build filters dynamically
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    if (action) {
      filter.action = action;
    }

    // Pagination
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 50)
    );

    const skip = (pageNumber - 1) * limitNumber;

    const [logs, totalLogs] = await Promise.all([
      AuditLog.find(filter)
        .populate("user", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      AuditLog.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      totalLogs,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalLogs / limitNumber),
      logs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get a specific audit log by ID
const getAuditLogById = async (req, res) => {
  try {
    const log = await AuditLog.findById(req.params.id)
      .populate("user", "name email role");

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Audit log not found."
      });
    }

    res.status(200).json({
      success: true,
      log
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getAllAuditLogs,
  getAuditLogById
};
