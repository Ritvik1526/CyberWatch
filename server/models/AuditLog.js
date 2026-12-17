
const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    action: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      enum: [
        "Authentication",
        "Event",
        "Alert",
        "Incident",
        "User",
        "System"
      ],
      default: "System"
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    ipAddress: {
      type: String,
      default: "Unknown"
    },

    resourceType: {
      type: String,
      default: ""
    },

    resourceId: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Success", "Failure"],
      default: "Success"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
