const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUserProfile,
    logoutUser,
    forgotPassword,
    resetPassword,
    updateUserProfile,
    changePassword
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

// Register API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Get Profile API
router.get("/profile", authMiddleware, getUserProfile);

// Update Profile API
router.put("/profile", authMiddleware, updateUserProfile);


// Logout API
router.post("/logout", authMiddleware, logoutUser);

// Forgot Password API
router.post("/forgot-password", forgotPassword);

// Reset Password API
router.post("/reset-password/:token", resetPassword);

// Change Password API
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;