const express = require("express");

const router = express.Router();

const {
  protect,
  authorize,
  requireApprovedSeller,
} = require("../middleware/authMiddleware");

const {
  getSellerDashboard,
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
} = require("../controllers/sellerController");

// All routes require an authenticated, approved seller.
router.use(protect, authorize("seller"), requireApprovedSeller);

router.get("/dashboard", getSellerDashboard);

router.route("/products")
  .get(getSellerProducts)
  .post(createSellerProduct);

router.route("/products/:id")
  .put(updateSellerProduct)
  .delete(deleteSellerProduct);

module.exports = router;