
const AuditLog = require("../models/AuditLog");

// Reusable function to create audit log entries
const createAuditLog = async ({
  user,
  action,
  category,
  description,
  ipAddress,
  resourceType,
  resourceId,
  status = "Success"
}) => {
  try {
    const auditLog = await AuditLog.create({
      user: user || null,
      action,
      category: category || "System",
      description,
      ipAddress: ipAddress || "Unknown",
      resourceType: resourceType || "",
      resourceId: resourceId || "",
      status
    });

    return auditLog;

  } catch (error) {
    // Audit logging failure should not interrupt the main operation
    console.error("Audit Logging Error:", error.message);
    return null;
  }
};

module.exports = createAuditLog;
