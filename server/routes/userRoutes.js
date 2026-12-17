
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateProfile,
  changePassword
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action."
      });
    }

    next();
  };
};

// All user routes require authentication
router.use(protect);

// Admin-only: Get all registered users
router.get("/", authorize("admin"), getAllUsers);

// Admin-only: Get a specific user
router.get("/:id", authorize("admin"), getUserById);

// Logged-in user: Update own profile
router.put("/profile", updateProfile);

// Logged-in user: Change own password
router.put("/change-password", changePassword);

module.exports = router;
