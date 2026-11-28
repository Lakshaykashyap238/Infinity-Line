
import express from "express";
import mongoose from "mongoose";

import Rating from "../models/Rating.js";
import Product from "../models/Product.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Validate product ID
async function findProduct(productId) {
  if (!/^\d+$/.test(String(productId))) {
    return null;
  }

  return Product.findOne({ id: Number(productId) });
}

// GET: Aggregate ratings for all products
// Used by homepage, categories, search and recommendations
router.get("/stats", async (req, res) => {
  try {
    const rows = await Rating.aggregate([
      {
        $group: {
          _id: {
            productId: "$productId",
            rating: "$rating",
          },
          count: { $sum: 1 },
        },
      },
    ]);

    const statsByProduct = {};

    for (const row of rows) {
      const productId = String(row._id.productId);
      const stars = row._id.rating;

      if (!statsByProduct[productId]) {
        statsByProduct[productId] = {
          rating: 0,
          reviewCount: 0,
          breakdown: {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
          },
        };
      }

      const stats = statsByProduct[productId];

      stats.breakdown[stars] = row.count;
      stats.reviewCount += row.count;
      stats.rating += stars * row.count;
    }

    for (const stats of Object.values(statsByProduct)) {
      stats.rating = stats.reviewCount
        ? stats.rating / stats.reviewCount
        : 0;
    }

    return res.status(200).json({
      success: true,
      statsByProduct,
    });
  } catch (error) {
    console.error("Bulk rating stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product rating statistics",
    });
  }
});

// GET: Public product ratings and reviews
router.get("/:productId", async (req, res) => {
  try {
    const product = await findProduct(req.params.productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const ratings = await Rating.find({
      productId: product.id,
    })
      .populate("user", "name")
      .sort({ updatedAt: -1 });

    const breakdown = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let totalStars = 0;

    const reviews = ratings.map((item) => {
      breakdown[item.rating]++;
      totalStars += item.rating;

      return {
        id: item._id.toString(),
        stars: item.rating,
        title: item.title,
        text: item.text,
        userName: item.user?.name || "Customer",
        date: item.updatedAt,
      };
    });

    const reviewCount = ratings.length;

    return res.status(200).json({
      success: true,
      stats: {
        rating: reviewCount
          ? totalStars / reviewCount
          : 0,
        reviewCount,
        breakdown,
      },
      reviews,
    });
  } catch (error) {
    console.error("Fetch ratings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product ratings",
    });
  }
});

// GET: Logged-in user's own review
router.get("/:productId/mine", authMiddleware, async (req, res) => {
  try {
    const product = await findProduct(req.params.productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const review = await Rating.findOne({
      user: req.user._id,
      productId: product.id,
    });

    return res.status(200).json({
      success: true,
      review: review
        ? {
            id: review._id.toString(),
            stars: review.rating,
            title: review.title,
            text: review.text,
            date: review.updatedAt,
          }
        : null,
    });
  } catch (error) {
    console.error("Fetch own rating error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your review",
    });
  }
});


// =====================================
// DELETE LOGGED-IN USER'S REVIEW
// =====================================

router.delete("/:productId", authMiddleware, async (req, res) => {
  try {
    const product = await findProduct(req.params.productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const deletedReview = await Rating.findOneAndDelete({
      user: req.user._id,
      productId: product.id,
    });

    if (!deletedReview) {
      return res.status(404).json({
        success: false,
        message: "Your review was not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your review has been deleted successfully.",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete your review.",
    });
  }
});
// POST: Create or update logged-in user's rating
router.post("/:productId", authMiddleware, async (req, res) => {
  try {
    const product = await findProduct(req.params.productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const { stars, title = "", text = "" } = req.body;

    if (
      !Number.isInteger(stars) ||
      stars < 1 ||
      stars > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (
      typeof title !== "string" ||
      typeof text !== "string" ||
      title.length > 80 ||
      text.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review details",
      });
    }

    const review = await Rating.findOneAndUpdate(
      {
        user: req.user._id,
        productId: product.id,
      },
      {
        $set: {
          rating: stars,
          title: title.trim(),
          text: text.trim(),
        },
      },
     {
  returnDocument: "after",
  upsert: true,
  runValidators: true,
  setDefaultsOnInsert: true,
}
    );

    return res.status(200).json({
      success: true,
      message: "Your review has been saved successfully",
      review: {
        id: review._id.toString(),
        stars: review.rating,
        title: review.title,
        text: review.text,
        date: review.updatedAt,
      },
    });
  } catch (error) {
    console.error("Save rating error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save your review",
    });
  }
});

export default router;
