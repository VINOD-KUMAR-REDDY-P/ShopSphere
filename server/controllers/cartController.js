const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// GET /api/cart
// Get the logged-in customer's cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      customer: req.user.id,
    }).populate("items.product");

    if (!cart) {
      cart = await Cart.create({
        customer: req.user.id,
        items: [],
      });
    }

    // Remove products that no longer exist
    const validItems = cart.items.filter(
      (item) => item.product !== null
    );

    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      await cart.save();
      cart = await Cart.findById(cart._id).populate("items.product");
    }

    const items = cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      itemTotal: item.product.price * item.quantity,
    }));

    const subtotal = items.reduce(
      (total, item) => total + item.itemTotal,
      0
    );

    res.status(200).json({
      success: true,
      cart: {
        _id: cart._id,
        items,
        totalItems: items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
        subtotal,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// POST /api/cart/items
// Add product to cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive whole number",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({
        message: "Product is out of stock",
      });
    }

    let cart = await Cart.findOne({
      customer: req.user.id,
    });

    if (!cart) {
      cart = await Cart.create({
        customer: req.user.id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    const updatedQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (updatedQuantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} units are available`,
      });
    }

    if (existingItem) {
      existingItem.quantity = updatedQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Product added to cart",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// PUT /api/cart/items/:productId
// Update item quantity
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const cart = await Cart.findOne({
      customer: req.user.id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (entry) => entry.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        message: "Product is not in your cart",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} units are available`,
      });
    }

    item.quantity = quantity;
    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart quantity updated",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE /api/cart/items/:productId
// Remove one product
const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const cart = await Cart.findOne({
      customer: req.user.id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Product removed from cart",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE /api/cart
// Clear entire cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customer: req.user.id,
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty",
      });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};