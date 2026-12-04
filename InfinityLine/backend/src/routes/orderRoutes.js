
import express from "express";
import { randomBytes } from "node:crypto";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All order routes require authentication
router.use(authMiddleware);

// =========================
// HELPER FUNCTIONS
// =========================

const generateOrderId = () => {
  return `IL-${Date.now()}-${randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;
};

const normalizePaymentMethod = (method) => {
  const value = String(method || "").trim().toLowerCase();

  if (value === "cod" || value.includes("cash")) {
    return "cod";
  }

  if (value === "online") {
    return "online";
  }

  return null;
};

// Handles prices stored as numbers or strings such as "₹599"
const parseProductPrice = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  const normalizedValue = String(value ?? "")
    .replace(/[₹,\s]/g, "")
    .trim();

  if (!normalizedValue) return null;

  const price = Number(normalizedValue);

  return Number.isFinite(price) && price >= 0 ? price : null;
};

// =========================
// POST /api/orders
// CREATE NEW ORDER
// =========================

router.post("/", async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body;

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your order must contain at least one product.",
      });
    }

    if (items.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Too many products in one order.",
      });
    }

    // Validate address
    if (!address || typeof address !== "object") {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    const requiredAddressFields = [
      "fullName",
      "mobile",
      "house",
      "area",
      "city",
      "state",
      "pincode",
    ];

    const missingAddressField = requiredAddressFields.find(
      (field) => !String(address[field] || "").trim()
    );

    if (missingAddressField) {
      return res.status(400).json({
        success: false,
        message: `Delivery address is missing ${missingAddressField}.`,
      });
    }

    // Validate payment method
    const normalizedPaymentMethod =
      normalizePaymentMethod(paymentMethod);

    if (!normalizedPaymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method.",
      });
    }

    // Prepare order items using database product details
    const orderItems = [];

    for (const item of items) {
      if (!item || typeof item !== "object") {
        return res.status(400).json({
          success: false,
          message: "Invalid product details in your order.",
        });
      }

      const numericProductId = Number(
        item.productId ?? item.id
      );

      const quantity = Number(item.quantity);

      const selectedSize = String(
        item.selectedSize || ""
      ).trim();

      const selectedColor = String(
        item.selectedColor || ""
      ).trim();

      const image = String(item.image || "").trim();

      // Validate product ID and quantity
      if (
        !Number.isInteger(numericProductId) ||
        numericProductId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !selectedSize ||
        !selectedColor ||
        !image
      ) {
        return res.status(400).json({
          success: false,
          message: "One or more order items contain invalid details.",
        });
      }

      // Fetch actual product from MongoDB
      const product = await Product.findOne({
        id: numericProductId,
      }).lean();

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${numericProductId} was not found.`,
        });
      }

      const actualPrice = parseProductPrice(product.price);

      if (actualPrice === null) {
        return res.status(400).json({
          success: false,
          message: `Price is unavailable for ${product.name}.`,
        });
      }

      const actualName = String(product.name || "").trim();

      if (!actualName) {
        return res.status(400).json({
          success: false,
          message: "Product name is unavailable.",
        });
      }

      orderItems.push({
        productId: String(numericProductId),
        name: actualName,
        image,
        price: actualPrice,
        quantity,
        selectedSize,
        selectedColor,
      });
    }

    // Calculate totals on the backend
    const itemsTotal = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const deliveryCharge = itemsTotal >= 999 ? 0 : 49;

    const orderTotal = itemsTotal + deliveryCharge;

    // Create order in MongoDB
    const newOrder = await Order.create({
      orderId: generateOrderId(),

      user: req.user._id,

      items: orderItems,

      address: {
        fullName: String(address.fullName).trim(),
        mobile: String(address.mobile).trim(),
        house: String(address.house).trim(),
        area: String(address.area).trim(),
        city: String(address.city).trim(),
        state: String(address.state).trim(),
        pincode: String(address.pincode).trim(),
        label: address.label || "Home",
      },

      paymentMethod: normalizedPaymentMethod,

      // Payment is pending until verified/collected
      paymentStatus: "pending",

      itemsTotal,
      deliveryCharge,
      orderTotal,

      status: "Ordered",

      statusHistory: [
        {
          status: "Ordered",
          message: "Your order has been placed successfully.",
          updatedAt: new Date(),
        },
      ],

      orderDate: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      order: newOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place your order right now.",
    });
  }
});

// =========================
// GET /api/orders
// GET ALL ORDERS OF LOGGED-IN USER
// =========================

router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Fetch orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
});

// =========================
// GET /api/orders/:orderId
// GET SINGLE ORDER DETAILS
// =========================

router.get("/:orderId", async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Fetch order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
});

// =========================
// PATCH /api/orders/:orderId/cancel
// CANCEL ORDER
// =========================

router.patch("/:orderId/cancel", async (req, res) => {
  try {
    const cancellationReason = String(
      req.body?.reason || ""
    ).trim();

    const order = await Order.findOneAndUpdate(
      {
        orderId: req.params.orderId,
        user: req.user._id,
        status: {
          $in: ["Ordered", "Confirmed"],
        },
      },
      {
        $set: {
          status: "Cancelled",
          cancelledAt: new Date(),
          cancellationReason,
        },
        $push: {
          statusHistory: {
            status: "Cancelled",
            message:
              cancellationReason ||
              "Your order has been cancelled.",
            updatedAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        orderId: req.params.orderId,
        user: req.user._id,
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel your order.",
    });
  }
});




/* =====================================
   PATCH /api/orders/:orderId/return-exchange
   CUSTOMER RETURN / EXCHANGE REQUEST
===================================== */

router.patch("/:orderId/return-exchange", async (req, res) => {
  try {
    const type = String(req.body?.type || "")
      .trim()
      .toLowerCase();

    const reason = String(req.body?.reason || "").trim();

    if (!["return", "exchange"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid return or exchange option.",
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason for your request.",
      });
    }

    const order = await Order.findOne({
      orderId: req.params.orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.status !== "Delivered" || !order.deliveredAt) {
      return res.status(400).json({
        success: false,
        message: "Return or exchange is available only for delivered orders.",
      });
    }

    const currentTime = Date.now();
    const returnDeadline =
      order.deliveredAt.getTime() + 7 * 24 * 60 * 60 * 1000;

    if (currentTime > returnDeadline) {
      return res.status(400).json({
        success: false,
        message: "The 7-day return/exchange request period has expired.",
      });
    }

    const existingRequest = order.returnExchange;

    if (
      existingRequest &&
      !["not_requested", "rejected"].includes(existingRequest.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "A return or exchange request already exists for this order.",
      });
    }

    order.returnExchange = {
      type,
      status: "pending",
      reason,
      requestedAt: new Date(),
      reviewedAt: null,
      adminNote: "",
      completedAt: null,
    };

    await order.save();

    return res.status(200).json({
      success: true,
      message: `${type === "return" ? "Return" : "Exchange"} request submitted successfully.`,
      order,
    });
  } catch (error) {
    console.error("Customer return/exchange request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your return/exchange request.",
    });
  }
});

export default router;
