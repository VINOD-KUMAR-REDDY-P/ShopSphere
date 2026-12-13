const express = require("express");

const {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getPendingSellers,
  updateSellerApproval,
  getAllProducts,
  updateProductStatus,
} = require("../controllers/adminController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Every route requires an authenticated admin.
router.use(protect, authorize("admin"));

// Dashboard
router.get("/dashboard", getDashboardStats);

// User management
router.get("/users", getAllUsers);
router.put("/users/:userId/status", updateUserStatus);

// Seller approval
router.get("/sellers/pending", getPendingSellers);
router.put("/sellers/:sellerId/approval", updateSellerApproval);

// Product management
router.get("/products", getAllProducts);
router.put("/products/:productId/status", updateProductStatus);

module.exports = router;