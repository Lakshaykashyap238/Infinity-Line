
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    // Keep the existing frontend product ID.
    id: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    
    },


    // Flexible fields preserve the existing data structure.
     category: mongoose.Schema.Types.Mixed,
    gender: mongoose.Schema.Types.Mixed,

    image: mongoose.Schema.Types.Mixed,
    images: mongoose.Schema.Types.Mixed,

    price: mongoose.Schema.Types.Mixed,
    oldPrice: mongoose.Schema.Types.Mixed,
    discount: mongoose.Schema.Types.Mixed,

    rating: mongoose.Schema.Types.Mixed,
    reviewCount: mongoose.Schema.Types.Mixed,
    ratingBreakdown: mongoose.Schema.Types.Mixed,

    sizes: mongoose.Schema.Types.Mixed,
    sizeGuide: mongoose.Schema.Types.Mixed,
    colors: mongoose.Schema.Types.Mixed,

    about: mongoose.Schema.Types.Mixed,
    details: mongoose.Schema.Types.Mixed,
    specifications: mongoose.Schema.Types.Mixed,
  },
  {
    timestamps: true,
    strict: false,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
