const express = require("express");

const {
  registerUser,
  loginUser,
  getMe
} = require("../controllers/authController");

const {
  protect,
  authorize,
  requireApprovedSeller
} = require("../middleware/authMiddleware");

const {
  authLimiter,
} = require("../middleware/securityMiddleware");


const router = express.Router();

// Public routes
router.post("/register", authLimiter, registerUser);

router.post("/login", authLimiter, loginUser);

// Authenticated user
router.get("/me", protect, getMe);

// Admin-only test endpoint
router.get(
  "/admin-check",
  protect,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Admin!",
      user: req.user
    });
  }
);

// Approved seller-only test endpoint
router.get(
  "/seller-check",
  protect,
  authorize("seller"),
  requireApprovedSeller,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Approved Seller!",
      user: req.user
    });
  }
);

module.exports = router;