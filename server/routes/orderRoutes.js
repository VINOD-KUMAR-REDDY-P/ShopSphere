const express = require("express");

const {
  createRazorpayOrder,
  verifyPayment,
  getMyOrders,
} = require("../controllers/orderController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("customer"));

router.post("/create", createRazorpayOrder);

router.post("/verify", verifyPayment);

router.get("/my-orders", getMyOrders);

module.exports = router;