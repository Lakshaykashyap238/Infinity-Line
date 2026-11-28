
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const router = express.Router();

// All cart routes require login
router.use(authMiddleware);

// =========================
// HELPERS
// =========================

// Get correct image for each cart item
const serializeCart = (cart) => {
  return [...cart.items].reverse().map((item) => {
    const product = item.product?.toObject
      ? item.product.toObject()
      : item.product;

    if (!product) return null;

    return {
      ...product,
      image:
        item.image ||
        product.colors?.find((color) => color.name === item.color)?.image ||
        product.image,
      selectedSize: item.size,
      selectedColor: item.color,
      quantity: item.quantity,
    };
  }).filter(Boolean);
};
// Fetch updated cart for logged-in user
const respondWithCart = async (res, userId, message) => {
  const cart = await Cart.findOne({
    user: userId,
  }).populate("items.product");

  return res.status(200).json({
    success: true,
    message,
    items: cart ? serializeCart(cart) : [],
  });
};

// =========================
// GET /api/cart
// =========================

router.get("/", async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    return respondWithCart(
      res,
      req.user._id,
      "Cart fetched successfully."
    );
  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch cart.",
    });
  }
});

// =========================
// POST /api/cart/items
// Add product to cart
// =========================

router.post("/items", async (req, res) => {
  try {
    const {
      productId,
      selectedSize,
      selectedColor,
      selectedImage,
      quantity,
    } = req.body;

    const numericProductId = Number(productId);
    const itemQuantity = Number(quantity);

    if (
      !Number.isInteger(numericProductId) ||
      numericProductId <= 0 ||
      !selectedSize ||
      !selectedColor ||
      !Number.isInteger(itemQuantity) ||
      itemQuantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or cart details.",
      });
    }

    const product = await Product.findOne({
      id: numericProductId,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const colorImage = product.colors?.find(
      (color) => color.name === String(selectedColor)
    )?.image;

    const finalImage =
      selectedImage || colorImage || product.image;

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === product._id.toString() &&
        item.size === String(selectedSize) &&
        item.color === String(selectedColor)
    );

  if (existingItem) {
  const previousQuantity = existingItem.quantity;

  existingItem.quantity = Math.min(
    5,
    existingItem.quantity + itemQuantity
  );

  existingItem.image = finalImage;

  // Move to top only when quantity actually increases
  if (existingItem.quantity > previousQuantity) {
    const itemIndex = cart.items.findIndex(
      (item) => item._id.toString() === existingItem._id.toString()
    );

    const [updatedItem] = cart.items.splice(itemIndex, 1);
    cart.items.push(updatedItem);
  }
} else {
      cart.items.push({
        product: product._id,
        size: String(selectedSize),
        color: String(selectedColor),
        image: finalImage,
        quantity: Math.min(5, itemQuantity),
      });
    }

    await cart.save();

    return respondWithCart(
      res,
      req.user._id,
      "Product added to cart successfully."
    );
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add product to cart.",
    });
  }
});

// =========================
// PATCH /api/cart/items/quantity
// Update product quantity
// =========================

router.patch("/items/quantity", async (req, res) => {
  try {
    const {
      productId,
      selectedSize,
      selectedColor,
      quantity,
    } = req.body;

    const numericProductId = Number(productId);
    const newQuantity = Number(quantity);

    if (
      !Number.isInteger(numericProductId) ||
      !selectedSize ||
      !selectedColor ||
      !Number.isInteger(newQuantity) ||
      newQuantity < 0 ||
      newQuantity > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart quantity or item details.",
      });
    }

    const product = await Product.findOne({
      id: numericProductId,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const item = cart.items.find(
      (cartItem) =>
        cartItem.product.toString() === product._id.toString() &&
        cartItem.size === String(selectedSize) &&
        cartItem.color === String(selectedColor)
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found.",
      });
    }

     if (newQuantity === 0) {
  cart.items = cart.items.filter(
    (cartItem) =>
      cartItem._id.toString() !== item._id.toString()
  );
} else if (newQuantity > item.quantity) {
  // Quantity increased: move this item to the end
  // serializeCart() reverses the array, so it appears at the top
  const itemIndex = cart.items.findIndex(
    (cartItem) => cartItem._id.toString() === item._id.toString()
  );

  const [updatedItem] = cart.items.splice(itemIndex, 1);

  updatedItem.quantity = newQuantity;

  cart.items.push(updatedItem);
} else {
  // Quantity decreased: keep the existing position
  item.quantity = newQuantity;
}

    await cart.save();

    return respondWithCart(
      res,
      req.user._id,
      "Cart quantity updated successfully."
    );
  } catch (error) {
    console.error("Update cart quantity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update cart quantity.",
    });
  }
});

// =========================
// DELETE /api/cart/items
// Remove one product from cart
// =========================

router.delete("/items", async (req, res) => {
  try {
    const {
      productId,
      selectedSize,
      selectedColor,
    } = req.body;

    const numericProductId = Number(productId);

    if (
      !Number.isInteger(numericProductId) ||
      !selectedSize ||
      !selectedColor
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item details.",
      });
    }

    const product = await Product.findOne({
      id: numericProductId,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.product.toString() === product._id.toString() &&
          item.size === String(selectedSize) &&
          item.color === String(selectedColor)
        )
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found.",
      });
    }

    await cart.save();

    return respondWithCart(
      res,
      req.user._id,
      "Product removed from cart successfully."
    );
  } catch (error) {
    console.error("Remove from cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove product from cart.",
    });
  }
});

// =========================
// POST /api/cart/items/remove-many
// Remove only successfully ordered items
// =========================

router.post("/items/remove-many", async (req, res) => {
  try {
    const { items } = req.body;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
   items.some(
  (item) =>
    !item ||
    !Number.isInteger(Number(item.productId)) ||
    Number(item.productId) <= 0 ||
    typeof item.selectedSize !== "string" ||
    !item.selectedSize.trim() ||
    typeof item.selectedColor !== "string" ||
    !item.selectedColor.trim()
)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ordered cart items.",
      });
    }

    // Convert frontend product IDs into MongoDB product IDs
    const productIds = [
      ...new Set(items.map((item) => Number(item.productId))),
    ];

    const products = await Product.find({
      id: { $in: productIds },
    }).select("_id id");

    const productMap = new Map(
      products.map((product) => [
        Number(product.id),
        product._id.toString(),
      ])
    );

    if (productMap.size !== productIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more products were not found.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return respondWithCart(
        res,
        req.user._id,
        "Cart is already empty."
      );
    }

    // Remove only matching product + size + color combinations
    cart.items = cart.items.filter((cartItem) => {
      return !items.some((orderedItem) => {
        const mongoProductId = productMap.get(
          Number(orderedItem.productId)
        );

        return (
          cartItem.product.toString() === mongoProductId &&
          cartItem.size === String(orderedItem.selectedSize) &&
          cartItem.color === String(orderedItem.selectedColor)
        );
      });
    });

    await cart.save();

    return respondWithCart(
      res,
      req.user._id,
      "Ordered items removed from cart successfully."
    );
  } catch (error) {
    console.error("Remove ordered items error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove ordered items from cart.",
    });
  }
});

export default router;
