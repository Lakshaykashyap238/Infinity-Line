
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import CardRating from "./CardRating";
import { userCart } from "../context/CartContext";

import "./ProductCard.css";

// Select default size and the color matching the displayed product image.
function getDefaultProductVariant(product) {
  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];

  const selectedSize = sizes.includes("M")
    ? "M"
    : sizes[0] || "";

  const colors = Array.isArray(product?.colors) ? product.colors : [];

  const validColors = colors.filter((color) => {
    const image = color?.image?.trim();

    return (
      color?.name &&
      image &&
      !/^\/images\/?$/.test(image)
    );
  });

  const matchingColor = validColors.find(
    (color) => color.image.trim() === product?.image?.trim()
  );

  const selectedColor = matchingColor || validColors[0] || null;

  return {
    selectedSize,
    selectedColor: selectedColor?.name || "",
    selectedImage: selectedColor?.image || product?.image || "",
  };
}

function ProductCard({ product, showAddToCart = true }) {
  const navigate = useNavigate();
  const { addToCart } = userCart();

  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const openProductDetails = () => {
    navigate(`/product/${product.id}`);
  };

  const handleQuickAdd = async (event) => {
    event.stopPropagation();

    const {
      selectedSize,
      selectedColor,
      selectedImage,
    } = getDefaultProductVariant(product);

    // Open Product Details if required variants are unavailable.
    if (!selectedSize || !selectedColor) {
      openProductDetails();
      return;
    }

    try {
      setIsAdding(true);

      await addToCart(
        {
          ...product,
          image: selectedImage,
        },
        selectedSize,
        selectedColor,
        1
      );
    } finally {
      setIsAdding(false);
    }
  };

  const price = Number(product.price);
  const oldPrice = Number(product.oldPrice);

  return (
    <article className="product-card">

      {/* PRODUCT IMAGE */}

      <button
        type="button"
        className="product-card-image"
        onClick={openProductDetails}
        aria-label={`View ${product.name}`}
      >
        {product.discount && (
          <span className="product-card-discount">
            {product.discount}
          </span>
        )}

        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
      </button>

      {/* PRODUCT INFORMATION */}

      <div className="product-card-info">

        <button
          type="button"
          className="product-card-name"
          onClick={openProductDetails}
        >
          {product.name}
        </button>

        {/* DYNAMIC RATINGS */}

        <CardRating product={product} />

        {/* PRICE */}

        <div className="product-card-pricing">
          <span className="product-card-price">
            ₹
            {Number.isFinite(price)
              ? price.toLocaleString("en-IN")
              : product.price}
          </span>

          {oldPrice > price && (
            <span className="product-card-old-price">
              ₹{oldPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        {/* ADD TO CART */}

        {showAddToCart && (
          <button
            type="button"
            className="product-card-add-btn"
            onClick={handleQuickAdd}
            disabled={isAdding}
          >
            <ShoppingCart size={16} />

            {isAdding ? "Adding..." : "Add to Cart"}
          </button>
        )}

      </div>
    </article>
  );
}

export default ProductCard;
