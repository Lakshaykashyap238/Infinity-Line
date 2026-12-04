
import express from "express";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

const router = express.Router();

// =====================================
// GET /api/admin/overview
// ADMIN DASHBOARD OVERVIEW
// =====================================

router.get("/overview", async (req, res) => {
  try {
    const now = new Date();

    const [
      totalOrders,
      totalProducts,
      totalCustomers,
      deliveredOrders,
      pendingOrders,
      cancelledOrders,
      paymentSummary,
      deliveredSales,
      recognizedSales,
    ] = await Promise.all([
      Order.countDocuments(),

      Product.countDocuments(),

      User.countDocuments({ role: "customer" }),

      Order.countDocuments({
        status: "Delivered",
      }),

      Order.countDocuments({
        status: {
          $in: [
            "Ordered",
            "Confirmed",
            "Shipped",
            "Out for Delivery",
          ],
        },
      }),

      Order.countDocuments({
        status: "Cancelled",
      }),

      Order.aggregate([
        {
          $group: {
            _id: "$paymentStatus",
            total: {
              $sum: "$orderTotal",
            },
          },
        },
      ]),

      // All delivered orders - informational figure
      Order.aggregate([
        {
          $match: {
            status: "Delivered",
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$orderTotal",
            },
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // Recognized sales:
      // 1. Order must be delivered.
      // 2. Seven-day eligibility date must have passed.
      // 3. Return/exchange must not be pending, approved or completed.
      Order.aggregate([
        {
          $match: {
            status: "Delivered",

            salesEligibleAt: {
              $ne: null,
              $lte: now,
            },

            "returnExchange.status": {
              $nin: [
                "pending",
                "approved",
                "completed",
              ],
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$orderTotal",
            },
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    const totalCollectedPayments = paymentSummary
      .filter((item) => item._id === "paid")
      .reduce((total, item) => total + item.total, 0);

    const totalPendingPayments = paymentSummary
      .filter((item) => item._id === "pending")
      .reduce((total, item) => total + item.total, 0);

    const totalDeliveredSales =
      deliveredSales[0]?.total || 0;

    const totalRecognizedSales =
      recognizedSales[0]?.total || 0;

    const recognizedSalesOrders =
      recognizedSales[0]?.count || 0;

    return res.status(200).json({
      success: true,

      overview: {
        totalOrders,
        totalProducts,
        totalCustomers,

        deliveredOrders,
        pendingOrders,
        cancelledOrders,

        totalDeliveredSales,
        totalRecognizedSales,
        recognizedSalesOrders,

        totalCollectedPayments,
        totalPendingPayments,
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard overview.",
    });
  }
});

// =====================================
// GET /api/admin/orders
// FETCH ALL CUSTOMER ORDERS
// =====================================

router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email mobile")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Admin orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch all orders.",
    });
  }
});


// =====================================
// GET /api/admin/sales/last-7-days
// LAST 7 DAYS RECOGNIZED SALES
// =====================================

router.get("/sales/last-7-days", async (req, res) => {
  try {
    const now = new Date();

    // Start of today (server's local timezone)
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    // Include today and previous 6 days
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);

    const sales = await Order.aggregate([
      {
        $match: {
          status: "Delivered",

          salesEligibleAt: {
            $ne: null,
            $gte: startDate,
            $lte: now,
          },

          "returnExchange.status": {
            $nin: [
              "pending",
              "approved",
              "completed",
            ],
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$salesEligibleAt",
            },
          },
          totalSales: {
            $sum: "$orderTotal",
          },
          totalOrders: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    // Create all 7 days with zero values initially
    const lastSevenDays = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);

      date.setDate(date.getDate() + i);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const existingSale = sales.find(
        (item) => item._id === dateKey
      );

      lastSevenDays.push({
        date: dateKey,

        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),

        totalSales: existingSale?.totalSales || 0,

        totalOrders: existingSale?.totalOrders || 0,
      });
    }

    const totalSales = lastSevenDays.reduce(
      (total, day) => total + day.totalSales,
      0
    );

    return res.status(200).json({
      success: true,

      period: "Last 7 Days",

      totalSales,

      sales: lastSevenDays,
    });
  } catch (error) {
    console.error("Last 7 days sales error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch last 7 days sales.",
    });
  }
});


// =====================================
// GET /api/admin/products/top-selling
// TOP 5 BEST-SELLING PRODUCTS
// =====================================

router.get("/products/top-selling", async (req, res) => {
  try {
    const now = new Date();

    const topProducts = await Order.aggregate([
      {
        $match: {
          status: "Delivered",

          salesEligibleAt: {
            $ne: null,
            $lte: now,
          },

          "returnExchange.status": {
            $nin: [
              "pending",
              "approved",
              "completed",
            ],
          },
        },
      },

      // Separate each product inside an order
      {
        $unwind: "$items",
      },

      // Group same products across all orders
      {
        $group: {
          _id: "$items.productId",

          productName: {
            $first: "$items.name",
          },

          image: {
            $first: "$items.image",
          },

          totalQuantitySold: {
            $sum: "$items.quantity",
          },

          totalRevenue: {
            $sum: {
              $multiply: [
                "$items.price",
                "$items.quantity",
              ],
            },
          },
        },
      },

      // Highest quantity sold first
      {
        $sort: {
          totalQuantitySold: -1,
          totalRevenue: -1,
        },
      },

      // Only top 5 products
      {
        $limit: 5,
      },

      {
        $project: {
          _id: 0,
          productId: "$_id",
          productName: 1,
          image: 1,
          totalQuantitySold: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: topProducts.length,
      products: topProducts,
    });

  } catch (error) {
    console.error("Top-selling products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch top-selling products.",
    });
  }
});


 // =====================================
// GET /api/admin/orders/status-distribution
// ORDER STATUS DISTRIBUTION
// =====================================

router.get("/orders/status-distribution", async (req, res) => {
  try {
    const orderStatuses = [
      "Ordered",
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    const statusCounts = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const distribution = orderStatuses.map((status) => {
      const matchingStatus = statusCounts.find(
        (item) => item._id === status
      );

      return {
        status,
        count: matchingStatus?.count || 0,
      };
    });

    return res.status(200).json({
      success: true,
      totalOrders: distribution.reduce(
        (total, item) => total + item.count,
        0
      ),
      distribution,
    });
  } catch (error) {
    console.error("Order status distribution error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order status distribution.",
    });
  }
});

export default router;
