
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    sourceIP: {
      type: String,
      required: true,
      trim: true
    },

    alertType: {
      type: String,
      required: true,
      trim: true
    },

    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: ["New", "Acknowledged", "Investigating", "Resolved"],
      default: "New"
    },

    relatedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SecurityEvent",
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Alert", alertSchema);
