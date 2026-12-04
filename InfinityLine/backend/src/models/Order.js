
import mongoose from "mongoose";

// =========================
// ORDER ITEM SCHEMA
// =========================

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    selectedSize: { type: String, required: true, trim: true },
    selectedColor: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// =========================
// DELIVERY ADDRESS SCHEMA
// =========================

const orderAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    house: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    label: {
      type: String,
      enum: ["Home", "Office", "Other"],
      default: "Home",
    },
  },
  { _id: false }
);

// =========================
// ORDER STATUS HISTORY
// =========================

const orderStatusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    message: { type: String, trim: true, default: "" },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// =========================
// RETURN / EXCHANGE REQUEST
// =========================

const returnExchangeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["return", "exchange"],
      default: null,
    },
    status: {
      type: String,
      enum: [
        "not_requested",
        "pending",
        "approved",
        "rejected",
        "completed",
      ],
      default: "not_requested",
    },
    reason: { type: String, trim: true, default: "" },
    requestedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
    adminNote: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

// =========================
// MAIN ORDER SCHEMA
// =========================

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one item.",
      },
    },

    address: {
      type: orderAddressSchema,
      required: true,
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "online"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    itemsTotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    orderTotal: { type: Number, required: true, min: 0 },

    status: {
      type: String,
      enum: [
        "Ordered",
        "Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Ordered",
      index: true,
    },

    deliveredAt: { type: Date, default: null },
    salesEligibleAt: { type: Date, default: null },

    returnExchange: {
      type: returnExchangeSchema,
      default: () => ({}),
    },

    statusHistory: {
      type: [orderStatusHistorySchema],
      default: [],
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },

    // Status before cancellation, used for safe restoration
    cancelledFromStatus: {
      type: String,
      enum: [
        "Ordered",
        "Confirmed",
        "Shipped",
        "Out for Delivery",
        null,
      ],
      default: null,
    },

    // Additional explanation when reason is Other
    cancellationDetails: {
      type: String,
      trim: true,
      default: "",
    },

    orderDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
