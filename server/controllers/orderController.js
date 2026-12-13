const crypto = require("crypto");
const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const razorpay = require("../config/razorpay");

const {
  createNotification,
  createNotifications,
} = require("../utils/notificationService");

// POST /api/orders/create
// Create a Razorpay payment order
const createRazorpayOrder = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      addressLine,
      city,
      state,
      postalCode,
    } = req.body;

    // Validate delivery address
    const addressFields = [
      fullName,
      phone,
      addressLine,
      city,
      state,
      postalCode,
    ];

    if (
      addressFields.some(
        (value) => typeof value !== "string" || !value.trim()
      )
    ) {
      return res.status(400).json({
        message: "Please provide all delivery address details",
      });
    }

    const cart = await Cart.findOne({
      customer: req.user.id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({
          message: "A product in your cart is no longer available",
        });
      }

      if (!product.seller) {
        return res.status(400).json({
          message: `${product.name || product.title} is not assigned to a seller`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name || product.title}`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          message: "A product has an invalid price",
        });
      }

      subtotal += price * item.quantity;

      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name || product.title,
        image: product.image || product.imageUrl || "",
        price,
        quantity: item.quantity,
      });
    }

    // Razorpay accepts amounts in paise
    const amountInPaise = Math.round(subtotal * 100);

    if (
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise <= 0
    ) {
      return res.status(400).json({
        message: "Invalid order amount",
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `SS-${Date.now()}-${String(req.user.id).slice(-6)}`,
    });

    const order = await Order.create({
      customer: req.user.id,
      items: orderItems,
      shippingAddress: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: "India",
      },
      subtotal,
      totalAmount: subtotal,
      currency: "INR",
      paymentStatus: "pending",
      orderStatus: "pending",
      razorpayOrderId: razorpayOrder.id,
    });

    res.status(201).json({
      success: true,
      message: "Payment order created",
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create order error:", error);

    res.status(500).json({
      message: "Unable to create payment order",
    });
  }
};

// POST /api/orders/verify
// Verify Razorpay payment and confirm order
const verifyPayment = async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    orderId,
  } = req.body;

  let order;

  try {
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !mongoose.Types.ObjectId.isValid(orderId)
    ) {
      return res.status(400).json({
        message: "Payment verification details are incomplete",
      });
    }

    order = await Order.findOne({
      _id: orderId,
      customer: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        message: "Payment order does not match",
      });
    }

    // Avoid processing the same successful payment twice
    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment was already verified",
        order,
      });
    }

    if (order.paymentStatus !== "pending") {
      return res.status(400).json({
        message: "This order cannot be paid",
      });
    }

    // Verify Razorpay signature on the backend
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        message: "Invalid payment signature",
      });
    }

    // Confirm the payment belongs to this Razorpay order
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.totalAmount * 100)
    ) {
      return res.status(400).json({
        message: "Payment is not captured or the amount does not match",
      });
    }

    // Update stock, order and cart together
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const currentOrder = await Order.findOne({
        _id: order._id,
        customer: req.user.id,
        paymentStatus: "pending",
      }).session(session);

      if (!currentOrder) {
        throw new Error("Order is no longer pending");
      }

      for (const item of currentOrder.items) {
        const result = await Product.updateOne(
          {
            _id: item.product,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            `Insufficient stock for ${item.name}`
          );
        }
      }

      currentOrder.paymentStatus = "paid";
      currentOrder.orderStatus = "confirmed";
      currentOrder.razorpayPaymentId = razorpay_payment_id;

      await currentOrder.save({ session });

      await Cart.updateOne(
        { customer: req.user.id },
        { $set: { items: [] } },
        { session }
      );

      await session.commitTransaction();

      // Notify the customer.
      await createNotification({
        recipient: req.user.id,
        type: "payment_success",
        title: "Payment successful",
        message: `Your payment for order #${order._id} was successful.`,
        link: `/orders/${order._id}`,
        data: {
          orderId: order._id.toString(),
        },
      });

      // Collect sellers who have products in this order.
      const sellerIds = order.items.map((item) => {
        return item.seller?._id || item.seller;
      });

      // Notify each unique seller.
      await createNotifications(sellerIds, {
        type: "order_placed",
        title: "New order received",
        message: "A customer has placed a new paid order containing your product.",
        link: "/seller/orders",
        data: {
          orderId: order._id.toString(),
        },
      });

      res.status(200).json({
        success: true,
        message: "Payment successful. Your order is confirmed!",
        order: currentOrder,
      });
    } catch (transactionError) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      // Payment has already been captured, but stock could not
      // be committed. Flag this for refund handling.
      await Order.updateOne(
        { _id: order._id, paymentStatus: "pending" },
        {
          $set: {
            paymentStatus: "refund_required",
            razorpayPaymentId: razorpay_payment_id,
          },
        }
      );

      console.error("Order transaction error:", transactionError);

      res.status(409).json({
        message:
          "Payment was received, but stock could not be confirmed. Your order has been flagged for a refund.",
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error("Payment verification error:", error);

    res.status(500).json({
      message: "Unable to verify payment",
    });
  }
};

// GET /api/orders/my-orders
// Basic customer order history
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getMyOrders,
};