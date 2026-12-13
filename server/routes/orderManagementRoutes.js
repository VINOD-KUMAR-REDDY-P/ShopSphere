const express = require("express");

const {
  getOrderById,
  getSellerOrders,
  updateSellerOrderItemStatus,
  getAllOrders,
  updateAdminOrderItemStatus,
} = require("../controllers/orderManagementController");

const {
  protect,
  authorize,
  requireApprovedSeller,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Customer: view one of their own orders
router.get(
  "/customer/:orderId",
  protect,
  authorize("customer"),
  getOrderById
);

// Seller: view orders containing their products
router.get(
  "/seller",
  protect,
  authorize("seller"),
  requireApprovedSeller,
  getSellerOrders
);

// Seller: update fulfillment status of their own product
router.put(
  "/seller/:orderId/items/:productId/status",
  protect,
  authorize("seller"),
  requireApprovedSeller,
  updateSellerOrderItemStatus
);

// Admin: view all orders
router.get(
  "/admin",
  protect,
  authorize("admin"),
  getAllOrders
);

// Admin: update an order item's status
router.put(
  "/admin/:orderId/items/:productId/status",
  protect,
  authorize("admin"),
  updateAdminOrderItemStatus
);

module.exports = router;