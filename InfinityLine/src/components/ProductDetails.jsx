import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { products } from "../data/products";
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

  // SIZE GUIDE DROPDOWN
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const product = products.find((item) => item.id === Number(id));

  // REVIEWS: saved reviews + the starting numbers from products.js
  // (must be called before any early return)
  const { reviews, saveReview, stats } = useProductReviews(product);

  useEffect(() => {
    if (!product?.colors?.length) {
      return;
    }

    const urlColor = product.colors.find(
      (color) => color.name.toLowerCase() === colorFromURL?.toLowerCase(),
    );

    const initialColor = urlColor || product.colors[0];

    setSelectedColor(initialColor.name);

    setSelectedGalleryImage(initialColor.image);

    setHoveredGalleryView("");
  }, [product, colorFromURL]);

  useEffect(() => {
    if (!product?.sizes?.length) {
      setSelectedSize("");
      return;
    }

    const urlSize = product.sizes.find(
      (size) => size.toLowerCase() === sizeFromURL?.toLowerCase(),
    );

    setSelectedSize(urlSize || product.sizes[0]);
  }, [product, sizeFromURL]);

  if (!product) {
    return <h2 className="product-not-found">Product not found</h2>;
  }
  const selectedColorData =
    product.colors?.find((color) => color.name === selectedColor) ||
    product.colors?.[0];

  // SELECTED COLOR IMAGE
  const selectedColorImage =
    selectedGalleryImage || selectedColorData?.image || product.image;

  // BUY NOW (asks the user to sign in first if needed)
  const handleBuyNow = () => {
    if (!selectedSize) {
      alert("Please Select the size");
      return;
    }

    requireAuth(() =>
      navigate("/checkout", {
        state: {
          product: { ...product, image: selectedColorImage },
          size: selectedSize,
          color: selectedColor,
          quantity,
        },
      }),
    );
  };

  // RATING (display only: 4.3 ★★★★☆ 1,284 ratings)
  // Shows empty stars + "No ratings yet" until the product has ratings.
  // Rendered in two places: mobile header and desktop info column.
  const renderRating = (extraClass = "") => {
    const hasRating = stats.reviewCount > 0;

    return (
      <div className={`details-rating ${extraClass}`}>
        {hasRating && (
          <span className="rating-value">{stats.rating.toFixed(1)}</span>
        )}

        <StarRating value={stats.rating} />

        {hasRating ? (
          <a href="#ratings" className="rating-count">
            {stats.reviewCount.toLocaleString("en-IN")} ratings
          </a>
        ) : (
          <span className="rating-count">No ratings yet</span>
        )}
      </div>
    );
  };

  return (
    <>
      <section className="product-details-page">
        <div className="product-details-mob">
          <div className="mob-top-row">
            <p>{product.gender}</p>
            {renderRating("mob-rating")}
          </div>
          <span>{product.name}</span>
        </div>
        <div className="product-left-section">
          <div className="product-gallery">
            <div className="product-gallery-thumbnails">
              {selectedColorData?.image && (
                <div
                  className="gallery-thumbnail"
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.image)
                  }
                  onMouseLeave={() => setHoveredGalleryView("")}
                >
                  <img
                    src={selectedColorData.image}
                    alt={`${product.name} Front`}
                  />
                </div>
              )}
              {selectedColorData?.sideImage && (
                <div
                  className="gallery-thumbnail"
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.sideImage)
                  }
                  onMouseLeave={() => setHoveredGalleryView("")}
                >
                  <img
                    src={selectedColorData.sideImage}
                    alt={`${product.name} Side`}
                  />
                </div>
              )}
              {selectedColorData?.backImage && (
                <div
                  className="gallery-thumbnail"
                  onMouseEnter={() =>
                    setHoveredGalleryView(selectedColorData.backImage)
                  }
                  onMouseLeave={() => setHoveredGalleryView("")}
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
                src={
                  hoveredGalleryView || selectedGalleryImage || selectedColorImage
                }
                alt={`${product.name} - ${selectedColor}`}
              />
            </div>
          </div>
        </div>

        <div className="product-middle-section">
          <div className="product-details-info">
            <p className="details-category">{product.gender}</p>

            {renderRating()}

            <h1 className="product-name">{product.name}</h1>

            <div className="details-line"></div>
            <div className="product-option">
              <div className="color-heading">
                <h3>Colour:</h3>
                <strong className="selected-color-name">
                  {hoveredColor || selectedColor}
                </strong>
              </div>
              <div className="color-product-options">
                {product.colors?.map((color) => (
                  <button
                    key={color.name}
                    className={`color-product-button ${selectedColor === color.name ? "selected-product-color" : ""}`}
                    onClick={() => {
                      setSelectedColor(color.name);
                      setSelectedGalleryImage(color.image);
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
                      <strong className="color-name-label">{color.name}</strong>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="product-option">
              <div className="size-option-heading">
                <h3>Size:</h3>
                <strong className="selected-size-name">
                  {hoveredSize || selectedSize}
                </strong>
                <button
                  className="size-guide-btn"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                >
                  Size Chart
                  <ChevronDown
                    size={16}
                    className={`size-guide-arrow ${showSizeGuide ? "arrow-up" : ""}`}
                  />
                </button>
              </div>

              <div className="size-options">
                {product.sizes?.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${selectedSize === size ? "selected-size" : ""} ${size.includes("Months") || size.includes("Years") ? "age-size" : ""}`}
                    onClick={() => setSelectedSize(size)}
                    onMouseEnter={() => setHoveredSize(size)}
                    onMouseLeave={() => setHoveredSize("")}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {showSizeGuide && product.sizeGuide && (
                <div className="size-guide-dropdown">
                  <div
                    className={`size-guide-header ${product.gender === "ladies" ? "four-columns" : "three-columns"}`}
                  >
                    <span>Size</span>
                    {product.gender === "ladies" && (
                      <>
                        <span>Bust</span>
                        <span>Waist</span>
                      </>
                    )}
                    {(product.gender === "gents" ||
                      product.gender === "kids") && <span>Chest</span>}
                    <span>Length</span>
                  </div>
                  {product.sizes?.map((size) => {
                    const guide = product.sizeGuide[size];
                    if (!guide) return null;
                    return (
                      <div
                        className={`size-guide-row ${product.gender === "ladies" ? "four-columns" : "three-columns"}`}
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

            <div className="product-extra-information">
              <h2>Product Details</h2>
              {product.details && (
                <details className="product-dropdown" open>
                  <summary>
                    <strong>Top highlights</strong>
                    <ChevronDown size={20} className="product-dropdown-chevron" />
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
              {product.specifications && (
                <details className="product-dropdown">
                  <summary>
                    <strong>Specifications</strong>
                    <ChevronDown size={20} className="product-dropdown-chevron" />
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

        <div className="product-right-section">
          <div className="right-product-price">
            <strong>
              <span className="rupee-symbol">₹</span>
              {product.price}
              <span className="rupee-symbol">00</span>
            </strong>
          </div>

          <div className="stock-status">In Stock</div>
          <div className="delivery-section"></div>
          <div className="quantity-select-wrapper">
            <div className="quantity-display">Quantity: {quantity}</div>

            <select
              className="quantity-select"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              aria-label="Select quantity"
            >
              {[1, 2, 3, 4].map((qty) => (
                <option key={qty} value={qty}>
                  {qty}
                </option>
              ))}
            </select>

            <ChevronDown size={17} className="quantity-select-arrow" />
          </div>
          <div className="details-buttons">
            <button
              className="details-add-cart"
              onClick={() => {
                if (!selectedSize) {
                  alert("Please Select the size");
                  return;
                }

                addToCart(
                  {
                    ...product,
                    image: selectedColorImage,
                  },
                  selectedSize,
                  selectedColor,
                  quantity,
                );
              }}
            >
              Add to Cart
            </button>

            <button className="buy-now-btn" onClick={handleBuyNow}>
              Buy Now
            </button>
          </div>
        </div>
      </section>

      {/* CUSTOMER RATINGS + WRITE A REVIEW + REVIEWS LIST */}
      <ReviewSection
        stats={stats}
        reviews={reviews}
        onSaveReview={saveReview}
      />

      {/* RECOMMENDED PRODUCTS (full width, above the footer) */}
      <RecommendedProducts currentProduct={product} />
    </>
  );
}

export default ProductDetails;