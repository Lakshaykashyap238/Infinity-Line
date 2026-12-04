
import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// =====================================
// ALLOWED ORDER STATUS TRANSITIONS
// =====================================

const ALLOWED_STATUS_TRANSITIONS = {
  Ordered: ["Confirmed", "Cancelled"],
  Confirmed: ["Shipped", "Cancelled"],
  Shipped: ["Out for Delivery"],
  "Out for Delivery": ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

const RETURN_EXCHANGE_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "completed",
];

const CANCELLATION_REASONS = [
  "Customer requested cancellation",
  "Product out of stock",
  "Payment issue",
  "Incorrect order details",
  "Delivery unavailable",
  "Other",
];

// =====================================
// PATCH /api/admin/orders/:orderId/status
// UPDATE ORDER STATUS
// =====================================

router.patch("/:orderId/status", async (req, res) => {
  try {
    const { status, cancellationReason, cancellationDetails } =
      req.body;

    const orderId = req.params.orderId;

    if (
      typeof status !== "string" ||
      !Object.prototype.hasOwnProperty.call(
        ALLOWED_STATUS_TRANSITIONS,
        status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentStatus = order.status;

    const allowedNextStatuses =
      ALLOWED_STATUS_TRANSITIONS[currentStatus];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${currentStatus} to ${status}.`,
        currentStatus,
        allowedNextStatuses,
      });
    }

    // =====================================
    // VALIDATE CANCELLATION INFORMATION
    // =====================================

    if (status === "Cancelled") {
      if (
        typeof cancellationReason !== "string" ||
        !CANCELLATION_REASONS.includes(cancellationReason)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid cancellation reason.",
        });
      }

      if (
        cancellationReason === "Other" &&
        (typeof cancellationDetails !== "string" ||
          !cancellationDetails.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter the cancellation explanation.",
        });
      }

      if (
        typeof cancellationDetails === "string" &&
        cancellationDetails.trim().length > 500
      ) {
        return res.status(400).json({
          success: false,
          message: "Cancellation explanation cannot exceed 500 characters.",
        });
      }
    }

    const updatedAt = new Date();

    // =====================================
    // DELIVERY AND SALES ELIGIBILITY
    // =====================================

    if (status === "Delivered") {
      order.deliveredAt = updatedAt;

      order.salesEligibleAt = new Date(
        updatedAt.getTime() + 7 * 24 * 60 * 60 * 1000
      );
    }

    // =====================================
    // CANCELLATION
    // =====================================

    if (status === "Cancelled") {
      order.cancelledAt = updatedAt;
      order.cancelledFromStatus = currentStatus;
      order.cancellationReason = cancellationReason;
      order.cancellationDetails =
        cancellationReason === "Other"
          ? cancellationDetails.trim()
          : "";

      order.statusHistory.push({
        status: "Cancelled",
        message: `Order cancelled. Reason: ${cancellationReason}${
          cancellationReason === "Other"
            ? ` - ${cancellationDetails.trim()}`
            : ""
        }`,
        updatedAt,
      });
    } else {
      order.statusHistory.push({
        status,
        message: `Order status updated to ${status}.`,
        updatedAt,
      });
    }

    order.status = status;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    console.error("Admin update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
});

// =====================================
// PATCH /api/admin/orders/:orderId/restore-cancellation
// RESTORE ACCIDENTALLY CANCELLED ORDER
// =====================================

router.patch(
  "/:orderId/restore-cancellation",
  async (req, res) => {
    try {
      const order = await Order.findOne({
        orderId: req.params.orderId,
      });

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      if (order.status !== "Cancelled") {
        return res.status(400).json({
          success: false,
          message: "Only cancelled orders can be restored.",
        });
      }

      const previousStatus = order.cancelledFromStatus;

      const validPreviousStatuses = [
        "Ordered",
        "Confirmed",
      ];

      if (!validPreviousStatuses.includes(previousStatus)) {
        return res.status(400).json({
          success: false,
          message:
            "This order cannot be restored automatically because its previous status is missing or invalid.",
        });
      }

      const updatedAt = new Date();

      order.status = previousStatus;

      order.statusHistory.push({
        status: previousStatus,
        message: `Cancellation reversed by admin. Order restored to ${previousStatus}.`,
        updatedAt,
      });

      await order.save();

      return res.status(200).json({
        success: true,
        message: `Order restored to ${previousStatus} successfully.`,
        order,
      });
    } catch (error) {
      console.error("Admin restore order error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to restore cancelled order.",
      });
    }
  }
);

// =====================================
// PATCH /api/admin/orders/:orderId/return-exchange
// REVIEW RETURN / EXCHANGE REQUEST
// =====================================

router.patch(
  "/:orderId/return-exchange",
  async (req, res) => {
    try {
      const { status, adminNote } = req.body;

      if (!RETURN_EXCHANGE_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid return/exchange status.",
        });
      }

      const order = await Order.findOne({
        orderId: req.params.orderId,
      });

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      const request = order.returnExchange;

      if (
        !request ||
        request.status === "not_requested" ||
        !request.type
      ) {
        return res.status(400).json({
          success: false,
          message:
            "No return/exchange request exists for this order.",
        });
      }

      if (
        request.status === "rejected" ||
        request.status === "completed"
      ) {
        return res.status(400).json({
          success: false,
          message: "This request has already been closed.",
        });
      }

      if (
        status === "completed" &&
        request.status !== "approved"
      ) {
        return res.status(400).json({
          success: false,
          message: "Only approved requests can be completed.",
        });
      }

      if (
        status === "approved" &&
        request.status !== "pending"
      ) {
        return res.status(400).json({
          success: false,
          message: "Only pending requests can be approved.",
        });
      }

      if (
        status === "rejected" &&
        request.status !== "pending"
      ) {
        return res.status(400).json({
          success: false,
          message: "Only pending requests can be rejected.",
        });
      }

      request.status = status;
      request.reviewedAt = new Date();

      if (typeof adminNote === "string") {
        request.adminNote = adminNote.trim();
      }

      if (status === "completed") {
        request.completedAt = new Date();
      }

      await order.save();

      return res.status(200).json({
        success: true,
        message:
          "Return/exchange request updated successfully.",
        order,
      });
    } catch (error) {
      console.error("Admin return/exchange error:", error);

      return res.status(500).json({
        success: false,
        message:
          "Unable to update return/exchange request.",
      });
    }
  }
);

export default router;
