import express from "express";
import Product from "../models/Product.js";

const router = express.Router();

// GET all products from MongoDB
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ id: 1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Error fetching products:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
});

// GET one product by its ID
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({
      id: Number(req.params.id),
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Error fetching product:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
});

export default router;