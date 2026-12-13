const mongoose = require("mongoose");
const Order = require("../models/Order");
const getOverallOrderStatus = require("../utils/orderStatus");
const {
  createNotification,
} = require("../utils/notificationService");

// GET /api/orders/:orderId
// Customer views their own order
const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: req.user.id,
    })
      .populate("items.product", "name title image imageUrl")
      .populate("items.seller", "name");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET /api/seller/orders
// Seller sees orders containing their products
const getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      "items.seller": req.user.id,
      paymentStatus: "paid",
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    const sellerOrders = orders.map((order) => {
      const sellerItems = order.items.filter(
        (item) =>
          item.seller &&
          item.seller.toString() === req.user.id.toString()
      );

      return {
        _id: order._id,
        customer: order.customer,
        shippingAddress: order.shippingAddress,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        items: sellerItems,
      };
    });

    res.status(200).json({
      success: true,
      count: sellerOrders.length,
      orders: sellerOrders,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// PUT /api/seller/orders/:orderId/items/:productId/status
// Seller updates their own product's fulfillment status
const updateSellerOrderItemStatus = async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    const { status } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({
        message: "Invalid order or product ID",
      });
    }

    const allowedStatuses = [
      "processing",
      "shipped",
      "delivered",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid fulfillment status",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      paymentStatus: "paid",
    });

    if (!order) {
      return res.status(404).json({
        message: "Paid order not found",
      });
    }

    const item = order.items.find(
      (entry) =>
        entry.product.toString() === productId &&
        entry.seller.toString() === req.user.id.toString()
    );

    if (!item) {
      return res.status(404).json({
        message: "You do not own this order item",
      });
    }

    const currentStatus = item.fulfillmentStatus || "confirmed";

    const allowedTransitions = {
      confirmed: ["processing"],
      processing: ["shipped"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: [],
    };

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${currentStatus} to ${status}`,
      });
    }

    item.fulfillmentStatus = status;
    item.statusUpdatedAt = new Date();

    order.orderStatus = getOverallOrderStatus(order.items);

    await order.save();

    const statusMessages = {
      processing: "Your order is now being processed.",
      shipped: "Your order has been shipped.",
      delivered: "Your order has been delivered.",
    };

    await createNotification({
      recipient: order.customer,
      type: "order_status",
      title: "Order status updated",
      message: statusMessages[status],
      link: `/orders/${order._id}`,
      data: {
        orderId: order._id.toString(),
        productId: productId,
        fulfillmentStatus: status,
      },
    });

    res.status(200).json({
      success: true,
      message: "Order item status updated",
      orderStatus: order.orderStatus,
      item,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET /api/admin/orders
// Admin sees all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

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

// PUT /api/admin/orders/:orderId/items/:productId/status
// Admin updates an individual item's fulfillment status

const updateAdminOrderItemStatus = async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    const { status } = req.body;

    // 1. Validate MongoDB IDs
    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({
        message: "Invalid order or product ID",
      });
    }

    // 2. Validate allowed statuses
    const allowedStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    // 3. Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // 4. Find product inside order
    const item = order.items.find(
      (entry) => entry.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        message: "Product not found in this order",
      });
    }

    // 5. Check payment status
    if (order.paymentStatus !== "paid") {
      return res.status(400).json({
        message: "Only paid orders can be updated",
      });
    }

    // 6. Validate status transitions
    const currentStatus = item.fulfillmentStatus || "confirmed";

    const allowedTransitions = {
      confirmed: ["processing"],
      processing: ["shipped"],
      shipped: ["delivered"],
      delivered: [],
    };

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${currentStatus} to ${status}`,
      });
    }

    // 7. Update item status
    item.fulfillmentStatus = status;
    item.statusUpdatedAt = new Date();

    // 8. Update overall order status
    order.orderStatus = getOverallOrderStatus(order.items);

    // 9. Save order
    await order.save();

    const adminStatusMessages = {
      confirmed: "Your order has been confirmed.",
      processing: "Your order is being processed.",
      shipped: "Your order has been shipped.",
      delivered: "Your order has been delivered.",
    };

    await createNotification({
      recipient: order.customer,
      type: "order_status",
      title: "Order status updated by ShopSphere",
      message: adminStatusMessages[status],
      link: `/orders/${order._id}`,
      data: {
        orderId: order._id.toString(),
        productId: productId,
        fulfillmentStatus: status,
      },
    });

    // 10. Send response
    return res.status(200).json({
      success: true,
      message: "Order item status updated successfully",
      orderStatus: order.orderStatus,
      itemStatus: item.fulfillmentStatus,
    });

  } catch (error) {
    console.error("Admin order status update error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  getOrderById,
  getSellerOrders,
  updateSellerOrderItemStatus,
  getAllOrders,
  updateAdminOrderItemStatus,
};