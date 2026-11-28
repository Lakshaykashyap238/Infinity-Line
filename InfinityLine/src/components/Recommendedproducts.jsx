
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { fetchProducts } from "../services/productsApi";
import CardRating from "./CardRating";
import { userCart } from "../context/CartContext";

import "./RecommendedProducts.css";

const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/\s+/g, "-");

const getProductId = (product) =>
  product?.id ?? product?._id;

const GENERIC_CATEGORIES = [
  "new-arrivals",
  "gents",
  "ladies",
  "kids",
  "gents-collection",
  "ladies-collection",
  "kids-collection",
];

const getTypeCategories = (product) => {
  const list = Array.isArray(product.category)
    ? product.category
    : product.category
      ? [product.category]
      : [];

  return list
    .map(normalize)
    .filter((category) => !GENERIC_CATEGORIES.includes(category));
};

// Default variant: Medium size + displayed image color
function getDefaultProductVariant(product) {
  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];

  const selectedSize = sizes.includes("M") ? "M" : sizes[0] || "";

  const colors = Array.isArray(product?.colors) ? product.colors : [];

  const validColors = colors.filter((color) => {
    const image = color?.image?.trim();

    return color?.name && image && !/^\/images\/?$/.test(image);
  });

  const matchingColor = validColors.find(
    (color) => color.image.trim() === product?.image?.trim(),
  );

  const selectedColor = matchingColor || validColors[0] || null;

  return {
    selectedSize,
    selectedColor: selectedColor?.name || "",
    selectedImage: selectedColor?.image || product?.image || "",
  };
}

// Discount display
function getDiscount(product) {
  const price = Number(product.price);
  const oldPrice = Number(product.oldPrice);

  if (product.discount) {
    const match = String(product.discount).match(/\d+(?:\.\d+)?/);

    if (match) {
      return `-${Math.round(Number(match[0]))}%`;
    }
  }

  if (oldPrice > price && price > 0) {
    return `-${Math.round(((oldPrice - price) / oldPrice) * 100)}%`;
  }

  return null;
}

// Individual recommended product
function RecommendedProductCard({ product }) {
  const navigate = useNavigate();

  const { addToCart } = userCart();

  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const price = Number(product.price);
  const oldPrice = Number(product.oldPrice);

  const discount = getDiscount(product);

  const openProduct = () => {
    navigate(`/product/${getProductId(product)}`);
  };

  const handleAddToCart = async () => {
    const { selectedSize, selectedColor, selectedImage } =
      getDefaultProductVariant(product);

    if (!selectedSize || !selectedColor) {
      openProduct();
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
        1,
      );
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article className="recommended-card">

      {/* PRODUCT IMAGE */}

      <button
        type="button"
        className="recommended-image"
        onClick={openProduct}
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
      </button>

      {/* PRODUCT INFORMATION */}

      <div className="recommended-info">
        <button
          type="button"
          className="recommended-name"
          onClick={openProduct}
        >
          {product.name}
        </button>

        {/* DYNAMIC RATINGS */}

        <div className="recommended-rating">
          <CardRating product={product} />
        </div>

        {/* PRICE */}

        <div className="recommended-price">
          {discount && (
            <span className="recommended-discount">
              {discount}
            </span>
          )}

          <span className="recommended-current-price">
            ₹{Math.floor(price).toLocaleString("en-IN")}
            <sup>
              {((price % 1) * 100).toString().padStart(2, "0")}
            </sup>
          </span>
        </div>

        {oldPrice > price && (
          <div className="recommended-mrp">
            M.R.P.: <del>₹{oldPrice.toLocaleString("en-IN")}</del>
          </div>
        )}
      </div>
    </article>
  );
}

function RecommendedProducts({ currentProduct, limit = 10 }) {
  const trackRef = useRef(null);

  // MongoDB products
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch products from database
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await fetchProducts();

        if (isMounted) {
          setProducts(data);
        }
      } catch (err) {
        console.error("Recommended products fetch error:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!currentProduct || loading || error) return null;

  const currentGender = normalize(currentProduct.gender);
  const currentCategories = getTypeCategories(currentProduct);

  // Same gender products only
  const sameGender = products.filter(
    (item) =>
      String(getProductId(item)) !==
        String(getProductId(currentProduct)) &&
      normalize(item.gender) === currentGender,
  );

  // Prefer same clothing category
  const sameCategory = sameGender.filter((item) =>
    getTypeCategories(item).some((category) =>
      currentCategories.includes(category),
    ),
  );

  const recommended = (
    sameCategory.length > 0 ? sameCategory : sameGender
  ).slice(0, limit);

  if (recommended.length === 0) return null;

  // Horizontal navigation
  const scrollTrack = (direction) => {
    const track = trackRef.current;

    if (!track) return;

    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <section className="recommended-section">

      {/* HEADING */}

      <div className="recommended-header">
        <h2 className="recommended-title">
        Recommended items to you
        </h2>
      </div>

      {/* LEFT / RIGHT ARROWS */}

      <div className="recommended-controls">
        <button
          type="button"
          aria-label="Previous products"
          onClick={() => scrollTrack(-1)}
        >
          <ChevronLeft size={24} />
        </button>

        <button
          type="button"
          aria-label="Next products"
          onClick={() => scrollTrack(1)}
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* PRODUCT SLIDER */}

      <div className="recommended-track" ref={trackRef}>
        {recommended.map((item) => (
          <div
            className="recommended-item"
            key={getProductId(item)}
          >
            <RecommendedProductCard product={item} />
          </div>
        ))}
      </div>

    </section>
  );
}

export default RecommendedProducts;
