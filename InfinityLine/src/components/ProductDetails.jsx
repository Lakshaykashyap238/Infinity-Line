import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Loader from "./Loader";
import { fetchProducts } from "../services/productsApi";
import { userCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useProductReviews } from "../services/reviews";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import RecommendedProducts from "./Recommendedproducts";
import StarRating from "./StarRating";
import ReviewSection from "./ReviewSection";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const colorFromURL = searchParams.get("color");
  const sizeFromURL = searchParams.get("size");

  const { addToCart } = userCart();
  const { requireAuth } = useAuth();

  const [selectedSize, setSelectedSize] = useState("");
  const [hoveredSize, setHoveredSize] = useState("");

  const [selectedColor, setSelectedColor] = useState("");
  const [hoveredColor, setHoveredColor] = useState("");

  const MAX_QUANTITY = 5;
  const [quantity, setQuantity] = useState(1);

  const [selectedGalleryImage, setSelectedGalleryImage] = useState("");
  const [selectedGalleryView, setSelectedGalleryView] = useState("front");
  const [hoveredGalleryView, setHoveredGalleryView] = useState("");

  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [product, setProduct] = useState(null);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // =========================
  // LOAD PRODUCT
  // =========================

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        const allProducts = await fetchProducts();

        const foundProduct = allProducts.find(
          (item) => Number(item.id) === Number(id)
        );

        if (isMounted) {
          setProduct(foundProduct || null);
          setProductError(
            foundProduct ? "" : "Product not found"
          );
        }
      } catch (err) {
        if (isMounted) {
          setProductError(
            err.message || "Unable to load product"
          );
        }
      } finally {
        if (isMounted) {
          setProductLoading(false);
        }
      }
    }

    setProductLoading(true);
    setProductError("");

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // =========================
  // DEFAULT COLOR + IMAGE
  // =========================

  useEffect(() => {
    if (!product?.colors?.length) return;

    const defaultColor =
      product.colors.find(
        (color) => color.name === colorFromURL
      ) || product.colors[0];

    setSelectedColor(defaultColor.name);
    setSelectedGalleryImage(defaultColor.image);

    setHoveredColor("");
    setHoveredGalleryView("");
  }, [product, colorFromURL]);

  // =========================
  // DEFAULT SIZE FROM URL
  // =========================

  useEffect(() => {
    if (!product?.sizes?.length) return;

    if (sizeFromURL && product.sizes.includes(sizeFromURL)) {
      setSelectedSize(sizeFromURL);
    }
  }, [product, sizeFromURL]);

  // Reviews hook must remain before conditional returns.
  const { reviews, saveReview, deleteReview, stats,} =
    useProductReviews(product);


if (productLoading) {
  return <Loader />;
}
  if (productError) {
    return (
      <h2 className="product-not-found">
        {productError}
      </h2>
    );
  }

  if (!product) {
    return (
      <h2 className="product-not-found">
        Product not found
      </h2>
    );
  }

  // =========================
  // SELECTED COLOR DATA
  // =========================

  const selectedColorData =
    product.colors?.find(
      (color) => color.name === selectedColor
    ) || product.colors?.[0];

  const finalSelectedColor =
    selectedColorData?.name || "";

  const selectedColorImage =
    selectedColorData?.image || product.image;

  const activeGalleryImage =
    hoveredGalleryView ||
    selectedGalleryImage ||
    selectedColorImage;

  // =========================
  // BUY NOW
  // =========================

  const handleBuyNow = () => {
    if (!selectedSize) {
      alert("Please Select the size");
      return;
    }

    requireAuth(() =>
      navigate("/checkout", {
        state: {
          product: {
            ...product,
            image: selectedColorImage,
          },
          size: selectedSize,
          color: finalSelectedColor,
          quantity,
        },
      })
    );
  };

  // =========================
  // RATING
  // =========================

  const renderRating = (extraClass = "") => {
    const hasRating = stats.reviewCount > 0;

    return (
      <div className={`details-rating ${extraClass}`}>
        {hasRating && (
          <span className="rating-value">
            {stats.rating.toFixed(1)}
          </span>
        )}

        <StarRating value={stats.rating} />

        {hasRating ? (
          <a href="#ratings" className="rating-count">
            {stats.reviewCount.toLocaleString("en-IN")} ratings
          </a>
        ) : (
          <span className="rating-count">
            No ratings yet
          </span>
        )}
      </div>
    );
  };

  // =========================
  // ADD TO CART
  // =========================

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert("Please Select the size");
      return;
    }

    if (!finalSelectedColor) {
      alert("Please Select the color");
      return;
    }

    await addToCart(
      {
        ...product,
        image: selectedColorImage,
      },
      selectedSize,
      finalSelectedColor,
      quantity
    );
  };

  return (
    <>
      <section className="product-details-page">

        {/* MOBILE PRODUCT HEADER */}

        <div className="product-details-mob">
          <div className="mob-top-row">
            <p>{product.gender}</p>
            {renderRating("mob-rating")}
          </div>

          <span>{product.name}</span>
        </div>

        {/* PRODUCT IMAGE GALLERY */}

        <div className="product-left-section">
          <div className="product-gallery">

            <div className="product-gallery-thumbnails">

              {selectedColorData?.image && (
                <div
                  className={`gallery-thumbnail ${
                    activeGalleryImage === selectedColorData.image
                      ? "active"
                      : ""
                  }`}
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.image)
                  }
                  onMouseLeave={() =>
                    setHoveredGalleryView("")
                  }
                  onClick={() => {
                    setSelectedGalleryImage(selectedColorData.image);
                    setHoveredGalleryView("");
                  }}
                >
                  <img
                    src={selectedColorData.image}
                    alt={`${product.name} Front`}
                  />
                </div>
              )}

              {selectedColorData?.sideImage && (
                <div
                  className={`gallery-thumbnail ${
                    selectedGalleryImage === selectedColorData.sideImage
                      ? "active"
                      : ""
                  }`}
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.sideImage)
                  }
                  onMouseLeave={() =>
                    setHoveredGalleryView("")
                  }
                  onClick={() => {
                    setSelectedGalleryImage(selectedColorData.sideImage);
                    setHoveredGalleryView("");
                  }}
                >
                  <img
                    src={selectedColorData.sideImage}
                    alt={`${product.name} Side`}
                  />
                </div>
              )}

              {selectedColorData?.backImage && (
                <div
                  className={`gallery-thumbnail ${
                    selectedGalleryImage === selectedColorData.backImage
                      ? "active"
                      : ""
                  }`}
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.backImage)
                  }
                  onMouseLeave={() =>
                    setHoveredGalleryView("")
                  }
                  onClick={() => {
                    setSelectedGalleryImage(selectedColorData.backImage);
                    setHoveredGalleryView("");
                  }}
                >
                  <img
                    src={selectedColorData.backImage}
                    alt={`${product.name} Back`}
                  />
                </div>
              )}

            </div>

            <div className="product-details-image">
              <img
                src={activeGalleryImage}
                alt={`${product.name} - ${finalSelectedColor}`}
              />
            </div>

          </div>
        </div>

        {/* PRODUCT INFORMATION */}

        <div className="product-middle-section">
          <div className="product-details-info">

            <p className="details-category">
              {product.gender}
            </p>

            {renderRating()}

            <h1 className="product-name">
              {product.name}
            </h1>

            <div className="details-line"></div>

            {/* COLOR SELECTION */}

            <div className="product-option">

              <div className="color-heading">
                <h3>Colour:</h3>

                <strong className="selected-color-name">
                  {hoveredColor || finalSelectedColor}
                </strong>
              </div>

              <div className="color-product-options">

                {product.colors?.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    className={`color-product-button ${
                      selectedColor === color.name
                        ? "selected-product-color"
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedColor(color.name);
                      setSelectedGalleryImage(color.image);
                      setHoveredGalleryView("");
                    }}
                    onMouseEnter={() => {
                      setHoveredColor(color.name);
                      setHoveredGalleryView(color.image);
                    }}
                    onMouseLeave={() => {
                      setHoveredColor("");
                      setHoveredGalleryView("");
                    }}
                    aria-label={color.name}
                    title={color.name}
                  >
                    <div className="color-product-image">
                      <img
                        src={color.image}
                        alt={`${product.name} ${color.name}`}
                      />

                      <strong className="color-name-label">
                        {color.name}
                      </strong>
                    </div>
                  </button>
                ))}

              </div>
            </div>

            {/* SIZE SELECTION */}

            <div className="product-option">

              <div className="size-option-heading">
                <h3>Size:</h3>

                <strong className="selected-size-name">
                  {hoveredSize || selectedSize}
                </strong>

                <button
                  className="size-guide-btn"
                  onClick={() =>
                    setShowSizeGuide((prev) => !prev)
                  }
                >
                  Size Chart

                  <ChevronDown
                    size={16}
                    className={`size-guide-arrow ${
                      showSizeGuide ? "arrow-up" : ""
                    }`}
                  />
                </button>
              </div>

              <div className="size-options">

                {product.sizes?.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${
                      selectedSize === size ? "selected-size" : ""
                    } ${
                      size.includes("Months") || size.includes("Years")
                        ? "age-size"
                        : ""
                    }`}
                    onClick={() => setSelectedSize(size)}
                    onMouseEnter={() => setHoveredSize(size)}
                    onMouseLeave={() => setHoveredSize("")}
                  >
                    {size}
                  </button>
                ))}

              </div>

              {/* SIZE GUIDE */}

              {showSizeGuide && product.sizeGuide && (
                <div className="size-guide-dropdown">

                  <div
                    className={`size-guide-header ${
                      product.gender === "ladies"
                        ? "four-columns"
                        : "three-columns"
                    }`}
                  >
                    <span>Size</span>

                    {product.gender === "ladies" && (
                      <>
                        <span>Bust</span>
                        <span>Waist</span>
                      </>
                    )}

                    {(product.gender === "gents" ||
                      product.gender === "kids") && (
                      <span>Chest</span>
                    )}

                    <span>Length</span>
                  </div>

                  {product.sizes?.map((size) => {
                    const guide = product.sizeGuide[size];

                    if (!guide) return null;

                    return (
                      <div
                        className={`size-guide-row ${
                          product.gender === "ladies"
                            ? "four-columns"
                            : "three-columns"
                        }`}
                        key={size}
                      >
                        <span>{size}</span>

                        {product.gender === "ladies" && (
                          <>
                            <span>{guide.bust}</span>
                            <span>{guide.waist}</span>
                          </>
                        )}

                        {(product.gender === "gents" ||
                          product.gender === "kids") && (
                          <span>{guide.chest}</span>
                        )}

                        <span>{guide.length}</span>
                      </div>
                    );
                  })}

                </div>
              )}

            </div>

            {/* PRODUCT PRICE */}

            <div className="details-price">

              <div className="price-discount">

                <strong>
                  <span className="rupee-symbol">₹</span>
                  {product.price}
                </strong>

                <span className="mrp-row">
                  M.R.P.: <del>₹{product.oldPrice}</del>
                </span>

              </div>

              <span>{product.discount}</span>

            </div>

            {/* PRODUCT DETAILS */}

            <div className="product-extra-information">

              <h2>Product Details</h2>

              {product.details && (
                <details className="product-dropdown" open>

                  <summary>
                    <strong>Top highlights</strong>

                    <ChevronDown
                      size={20}
                      className="product-dropdown-chevron"
                    />
                  </summary>

                  <div className="product-details-table">

                    {product.details.material && (
                      <div className="product-detail-row">
                        <strong>Material composition</strong>
                        <span>{product.details.material}</span>
                      </div>
                    )}

                    {product.details.pattern && (
                      <div className="product-detail-row">
                        <strong>Pattern</strong>
                        <span>{product.details.pattern}</span>
                      </div>
                    )}

                    {product.details.fit && (
                      <div className="product-detail-row">
                        <strong>Fit type</strong>
                        <span>{product.details.fit}</span>
                      </div>
                    )}

                    {product.details.colour && (
                      <div className="product-detail-row">
                        <strong>Colour</strong>
                        <span>{product.details.colour}</span>
                      </div>
                    )}

                    {product.details.sleeve && (
                      <div className="product-detail-row">
                        <strong>Sleeve type</strong>
                        <span>{product.details.sleeve}</span>
                      </div>
                    )}

                    {product.details.collar && (
                      <div className="product-detail-row">
                        <strong>Collar style</strong>
                        <span>{product.details.collar}</span>
                      </div>
                    )}

                    {product.details.neck && (
                      <div className="product-detail-row">
                        <strong>Neck style</strong>
                        <span>{product.details.neck}</span>
                      </div>
                    )}

                    {product.details.occasion && (
                      <div className="product-detail-row">
                        <strong>Occasion</strong>
                        <span>{product.details.occasion}</span>
                      </div>
                    )}

                    {product.details.country && (
                      <div className="product-detail-row">
                        <strong>Country of Origin</strong>
                        <span>{product.details.country}</span>
                      </div>
                    )}

                  </div>

                  {product.about && product.about.length > 0 && (
                    <div className="about-this-item">

                      <h3>About this item</h3>

                      <ul>
                        {product.about.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>

                    </div>
                  )}

                </details>
              )}

              {/* SPECIFICATIONS */}

              {product.specifications && (
                <details className="product-dropdown">

                  <summary>
                    <strong>Specifications</strong>

                    <ChevronDown
                      size={20}
                      className="product-dropdown-chevron"
                    />
                  </summary>

                  <div className="product-details-table">

                    {product.specifications.brand && (
                      <div className="product-detail-row">
                        <strong>Brand</strong>
                        <span>{product.specifications.brand}</span>
                      </div>
                    )}

                    {product.specifications.department && (
                      <div className="product-detail-row">
                        <strong>Department</strong>
                        <span>{product.specifications.department}</span>
                      </div>
                    )}

                    {product.specifications.productType && (
                      <div className="product-detail-row">
                        <strong>Product Type</strong>
                        <span>{product.specifications.productType}</span>
                      </div>
                    )}

                    {product.specifications.fabric && (
                      <div className="product-detail-row">
                        <strong>Fabric</strong>
                        <span>{product.specifications.fabric}</span>
                      </div>
                    )}

                  </div>

                </details>
              )}

            </div>

          </div>
        </div>

        {/* RIGHT PURCHASE SECTION */}

        <div className="product-right-section">

          <div className="right-product-price">
            <strong>
              <span className="rupee-symbol">₹</span>
              {product.price}
              <span className="rupee-symbol">00</span>
            </strong>
          </div>

          <div className="stock-status">
            In Stock
          </div>

          <div className="delivery-section"></div>

          {/* QUANTITY */}

          <div className="quantity-select-wrapper">

            <div className="quantity-display">
              Quantity: {quantity}
            </div>

            <select
              className="quantity-select"
              value={quantity}
              onChange={(e) =>
                setQuantity(
                  Math.min(
                    MAX_QUANTITY,
                    Math.max(1, Number(e.target.value))
                  )
                )
              }
              aria-label="Select quantity"
            >
              {[1, 2, 3, 4, 5].map((qty) => (
                <option key={qty} value={qty}>
                  {qty}
                </option>
              ))}
            </select>

            <ChevronDown
              size={17}
              className="quantity-select-arrow"
            />

          </div>

          {/* PURCHASE BUTTONS */}

          <div className="details-buttons">

            <button
              type="button"
              className="details-add-cart"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>

            <button
              type="button"
              className="buy-now-btn"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>

          </div>

        </div>

      </section>

      {/* CUSTOMER REVIEWS */}

      <ReviewSection
        stats={stats}
        reviews={reviews}
        onSaveReview={saveReview}
        onDeleteReview={deleteReview}
      />

      {/* RECOMMENDED PRODUCTS */}

      <RecommendedProducts currentProduct={product} />

    </>
  );
}

export default ProductDetails;