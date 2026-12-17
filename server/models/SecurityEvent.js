
const mongoose = require("mongoose");

const securityEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      trim: true
    },

    sourceIP: {
      type: String,
      required: true,
      trim: true
    },

    destinationIP: {
      type: String,
      default: "Unknown",
      trim: true
    },

    protocol: {
      type: String,
      enum: ["TCP", "UDP", "ICMP", "HTTP", "HTTPS", "OTHER"],
      default: "OTHER"
    },

    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Low"
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["New", "Investigating", "Resolved"],
      default: "New"
    },

    timestamp: {
      type: Date,
      default: Date.now
    },

    detectedBy: {
      type: String,
      default: "CyberWatch"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "SecurityEvent",
  securityEventSchema
);
