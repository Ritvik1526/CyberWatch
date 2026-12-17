
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const createAuditLog = require("../services/auditService");

// Get all registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get a user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update logged-in user's profile
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const updates = {};

    if (name !== undefined) {
      updates.name = name.trim();
    }

    if (email !== undefined) {
      updates.email = email.trim().toLowerCase();
    }

    if (updates.name === "") {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty."
      });
    }

    if (updates.email === "") {
      return res.status(400).json({
        success: false,
        message: "Email cannot be empty."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    await createAuditLog({
      user: req.user._id,
      action: "UPDATE_PROFILE",
      category: "User",
      description: "User updated their profile.",
      ipAddress: req.ip,
      resourceType: "User",
      resourceId: user._id.toString(),
      status: "Success"
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email address is already in use."
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Change logged-in user's password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required."
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect."
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    await createAuditLog({
      user: user._id,
      action: "CHANGE_PASSWORD",
      category: "Authentication",
      description: "User changed their password.",
      ipAddress: req.ip,
      resourceType: "User",
      resourceId: user._id.toString(),
      status: "Success"
    });

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getAllUsers,
  getUserById,
  updateProfile,
  changePassword
};
