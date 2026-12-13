const mongoose = require("mongoose");

const Product = require("../models/Product");
const InventoryLog = require("../models/InventoryLog");

const {
  createNotification,
} = require("../utils/notificationService");

const LOW_STOCK_LIMIT = 5;

// GET /api/inventory/dashboard
const getInventoryDashboard = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const products = await Product.find({
      seller: sellerId,
    }).lean();

    const totalProducts = products.length;

    const totalStock = products.reduce(
      (sum, product) => sum + Number(product.stock || 0),
      0
    );

    const lowStockProducts = products.filter(
      (product) =>
        Number(product.stock) > 0 &&
        Number(product.stock) <= LOW_STOCK_LIMIT
    );

    const outOfStockProducts = products.filter(
      (product) => Number(product.stock) === 0
    );

    const inventoryValue = products.reduce(
      (sum, product) =>
        sum +
        Number(product.price || 0) * Number(product.stock || 0),
      0
    );

    res.status(200).json({
      totalProducts,
      totalStock,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      inventoryValue,
      lowStockProducts,
      outOfStockProducts,
      lowStockLimit: LOW_STOCK_LIMIT,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load inventory dashboard",
    });
  }
};

// GET /api/inventory/products
const getInventoryProducts = async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user.id,
    })
      .populate("category", "name")
      .sort({ stock: 1, name: 1 });

    const formattedProducts = products.map((product) => {
      let stockStatus = "In Stock";

      if (product.stock === 0) {
        stockStatus = "Out of Stock";
      } else if (product.stock <= LOW_STOCK_LIMIT) {
        stockStatus = "Low Stock";
      }

      return {
        ...product.toObject(),
        stockStatus,
      };
    });

    res.status(200).json({
      products: formattedProducts,
      lowStockLimit: LOW_STOCK_LIMIT,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch inventory products",
    });
  }
};

// PUT /api/inventory/:productId

const updateInventory = async (req, res) => {
  let session;

  try {
    const { productId } = req.params;
    const { newStock, reason, note } = req.body;

    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    // Validate stock
    const numericStock = Number(newStock);

    if (
      newStock === undefined ||
      newStock === null ||
      newStock === "" ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        message: "Stock must be a whole number greater than or equal to zero",
      });
    }

    const allowedReasons = [
      "restock",
      "manual_adjustment",
      "correction",
    ];

    if (reason && !allowedReasons.includes(reason)) {
      return res.status(400).json({
        message: "Invalid inventory adjustment reason",
      });
    }

    if (note !== undefined && String(note).length > 300) {
      return res.status(400).json({
        message: "Note cannot exceed 300 characters",
      });
    }

    // Start MongoDB transaction
    session = await mongoose.startSession();
    session.startTransaction();

    // Find only the seller's own product
    const product = await Product.findOne({
      _id: productId,
      seller: req.user.id,
    }).session(session);

    if (!product) {
      await session.abortTransaction();

      return res.status(404).json({
        message: "Product not found in your inventory",
      });
    }

    const previousStock = Number(product.stock || 0);
    const change = numericStock - previousStock;

    // Update product stock
    product.stock = numericStock;
    await product.save({ session });


    // Create inventory history
    await InventoryLog.create(
      [
        {
          product: product._id,
          seller: req.user.id,
          previousStock,
          newStock: numericStock,
          change,
          reason: reason || "manual_adjustment",
          note: note || "",
        },
      ],
      { session }
    );

    // Commit stock and history together
    await session.commitTransaction();

    // Send notification separately.
    // A notification failure must not make a successful stock update look failed.
    // Notify only when stock crosses the low-stock threshold.
    if (previousStock > LOW_STOCK_LIMIT &&
        newStock <= LOW_STOCK_LIMIT) {

      await createNotification({
        recipient: req.user.id,
        type: "low_stock",
        title: "Low inventory alert",
        message: `Your product ${product.name} has only ${newStock} units remaining.`,
        link: "/seller/inventory",
        data: {
          productId: product._id.toString(),
          remainingStock: newStock,
        },
      });
    }
    return res.status(200).json({
      message: "Inventory updated successfully",
      product: {
        _id: product._id,
        name: product.name,
        previousStock,
        newStock: numericStock,
        change,
      },
    });
  } catch (error) {
    console.error("Inventory update error:", error);

    if (session && session.inTransaction()) {
      await session.abortTransaction();
    }

    return res.status(500).json({
      message: "Unable to update inventory",
      error: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// GET /api/inventory/history
const getInventoryHistory = async (req, res) => {
  try {
    const history = await InventoryLog.find({
      seller: req.user.id,
    })
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ history });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch inventory history",
    });
  }
};

module.exports = {
  getInventoryDashboard,
  getInventoryProducts,
  updateInventory,
  getInventoryHistory,
};