
import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    productId: {
      type: Number,
      required: true,
      index: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number between 1 and 5.",
      },
    },

    title: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },

    text: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  { timestamps: true }
);

// One rating per user for each product
ratingSchema.index(
  { user: 1, productId: 1 },
  { unique: true }
);

const Rating = mongoose.model("Rating", ratingSchema);

export default Rating;
