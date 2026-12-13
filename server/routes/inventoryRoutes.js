const express = require("express");

const router = express.Router();

const {
  protect,
  authorize,
  requireApprovedSeller,
} = require("../middleware/authMiddleware");

const {
  getInventoryDashboard,
  getInventoryProducts,
  updateInventory,
  getInventoryHistory,
} = require("../controllers/inventoryController");

router.use(protect, authorize("seller"), requireApprovedSeller);

router.get("/dashboard", getInventoryDashboard);

router.get("/products", getInventoryProducts);

router.put("/:productId", updateInventory);

router.get("/history", getInventoryHistory);

module.exports = router;