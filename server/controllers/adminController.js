
const mongoose = require("mongoose");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const {
  createNotification,
} = require("../utils/notificationService");

// Escape special regex characters in user search input.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// =====================================
// 1. ADMIN DASHBOARD STATISTICS
// =====================================

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalSellers,
      pendingSellers,
      approvedSellers,
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalOrders,
      paidOrders,
      pendingOrders,
      deliveredOrders,
      revenueResult,
    ] = await Promise.all([
      User.countDocuments(),

      User.countDocuments({
        role: "customer",
      }),

      User.countDocuments({
        role: "seller",
      }),

      User.countDocuments({
        role: "seller",
        sellerStatus: "pending",
      }),

      User.countDocuments({
        role: "seller",
        sellerStatus: "approved",
      }),

      Product.countDocuments(),

      Product.countDocuments({
        status: "active",
      }),

      Product.countDocuments({
        status: "inactive",
      }),

      Order.countDocuments(),

      Order.countDocuments({
        paymentStatus: "paid",
      }),

      Order.countDocuments({
        orderStatus: "pending",
      }),

      Order.countDocuments({
        orderStatus: "delivered",
      }),

      Order.aggregate([
        {
          $match: {
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$totalAmount",
            },
          },
        },
      ]),
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCustomers,
        totalSellers,
        pendingSellers,
        approvedSellers,
        totalProducts,
        activeProducts,
        inactiveProducts,
        totalOrders,
        paidOrders,
        pendingOrders,
        deliveredOrders,
        totalRevenue,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 2. GET ALL USERS
// =====================================

const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const { search, role, status } = req.query;

    const filter = {};

    if (
      role &&
      ["customer", "seller", "admin"].includes(role)
    ) {
      filter.role = role;
    }

    if (status === "active") {
      filter.isActive = { $ne: false };
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        limit,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 3. ACTIVATE / DEACTIVATE USER
// =====================================

const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be modified here.",
      });
    }

    user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: isActive
        ? "User activated successfully."
        : "User deactivated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 4. GET PENDING SELLERS
// =====================================

const getPendingSellers = async (req, res) => {
  try {
    const sellers = await User.find({
      role: "seller",
      sellerStatus: "pending",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sellers.length,
      sellers,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 5. APPROVE / REJECT SELLER
// =====================================

const updateSellerApproval = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { sellerStatus } = req.body;

    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID.",
      });
    }

    if (
      !["approved", "rejected"].includes(sellerStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected.",
      });
    }

    const seller = await User.findOne({
      _id: sellerId,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    if (seller.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "Activate this seller account before approval.",
      });
    }

    seller.sellerStatus = sellerStatus;

    await seller.save();

    await createNotification({
      recipient: seller._id,
      type: "seller_approval",
      title:
        sellerStatus === "approved"
          ? "Seller account approved"
          : "Seller application rejected",
      message:
        sellerStatus === "approved"
          ? "Congratulations! Your ShopSphere seller account has been approved. You can now manage your products."
          : "Your ShopSphere seller application has been rejected.",
      link:
        sellerStatus === "approved"
          ? "/seller"
          : "/profile",
      data: {
        sellerStatus,
      },
    });

    res.status(200).json({
      success: true,
      message:
        sellerStatus === "approved"
          ? "Seller approved successfully."
          : "Seller rejected successfully.",
      seller: {
        _id: seller._id,
        name: seller.name,
        email: seller.email,
        sellerStatus: seller.sellerStatus,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 6. GET ALL PRODUCTS
// =====================================

const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const { search, status } = req.query;

    const filter = {};

    if (status && ["active", "inactive"].includes(status)) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
      ];
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .populate("seller", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 7. ACTIVATE / DEACTIVATE PRODUCT
// =====================================

const updateProductStatus = async (req, res) => {
  try {
    const { productId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    product.status = status;

    await product.save();

    res.status(200).json({
      success: true,
      message:
        status === "active"
          ? "Product activated successfully."
          : "Product deactivated successfully.",
      product,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getPendingSellers,
  updateSellerApproval,
  getAllProducts,
  updateProductStatus,
};
