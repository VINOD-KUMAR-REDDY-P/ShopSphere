const Product = require("../models/Product");
const Category = require("../models/Category");

// @desc    Get seller dashboard statistics
// @route   GET /api/seller/dashboard
// @access  Approved Seller
const getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const products = await Product.find({ seller: sellerId });

    const totalProducts = products.length;

    const totalStock = products.reduce(
      (total, product) => total + Number(product.stock || 0),
      0
    );

    const outOfStockProducts = products.filter(
      (product) => Number(product.stock || 0) === 0
    ).length;

    const inventoryValue = products.reduce(
      (total, product) =>
        total + Number(product.price || 0) * Number(product.stock || 0),
      0
    );

    res.status(200).json({
      totalProducts,
      totalStock,
      outOfStockProducts,
      inventoryValue,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load seller dashboard",
    });
  }
};

// @desc    Get products belonging to logged-in seller
// @route   GET /api/seller/products
// @access  Approved Seller
const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user.id,
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch seller products",
    });
  }
};

// @desc    Add a product
// @route   POST /api/seller/products
// @access  Approved Seller

const createSellerProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      images,
      stock,
      category,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !description ||
      price === undefined ||
      stock === undefined ||
      !category
    ) {
      return res.status(400).json({
        message: "Please provide all required product fields",
      });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        message: "Enter a valid price and whole-number stock quantity",
      });
    }

    // Validate category ID
    if (!require("mongoose").isValidObjectId(category)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(400).json({
        message: "Selected category does not exist",
      });
    }

    // Generate unique product slug
    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const slug = `${baseSlug}-${Date.now()}`;

    // Support both image and images fields
    const productImages = Array.isArray(images)
      ? images
      : image
        ? [image]
        : [];

    // Create product
    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      price: numericPrice,
      stock: numericStock,
      category,
      seller: req.user.id,
      images: productImages,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });

  } catch (error) {
    console.error("CREATE PRODUCT ERROR:", error);

    res.status(500).json({
      message: error.message || "Unable to create product",
    });
  }
};


// @desc    Update seller's own product
// @route   PUT /api/seller/products/:id
// @access  Approved Seller
const updateSellerProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      seller: req.user.id,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you do not own this product",
      });
    }

    const {
      name,
      description,
      price,
      image,
      images,
      stock,
      category,
    } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Product name is required" });
      }
      product.name = name.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ message: "Description is required" });
      }
      product.description = description.trim();
    }

    if (price !== undefined) {
      const numericPrice = Number(price);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: "Invalid product price" });
      }

      product.price = numericPrice;
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);

      if (
        stock === null ||
        stock === "" ||
        !Number.isInteger(numericStock) ||
        numericStock < 0
      ) {
        return res.status(400).json({
          message: "Stock must be a whole number greater than or equal to zero",
        });
      }

      product.stock = numericStock;
    }

    if (image !== undefined) {
     product.images = image ? [image] : [];
    }

    if (images !== undefined) {
      product.images = images;
    }

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);

      if (!categoryExists) {
        return res.status(400).json({
          message: "Selected category does not exist",
        });
      }

      product.category = category;
    }

    await product.save();

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update product",
    });
  }
};

// @desc    Delete seller's own product
// @route   DELETE /api/seller/products/:id
// @access  Approved Seller
const deleteSellerProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      seller: req.user.id,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you do not own this product",
      });
    }

    await product.deleteOne();

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete product",
    });
  }
};

module.exports = {
  getSellerDashboard,
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
};