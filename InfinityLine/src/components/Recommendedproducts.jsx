import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { products } from "../data/products";
import "./Recommendedproducts.css";

const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/\s+/g, "-");

/*
 * These categories describe a collection / section of the shop,
 * not the TYPE of clothing, so they are ignored when matching.
 */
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

/*
 * "Recommended products for you"
 * Full-width section shown below the product details,
 * just above the footer.
 *
 * RULES
 * 1. Only products of the SAME gender are shown
 *    (men's product → only men's products, never women's).
 * 2. Of those, products sharing a clothing category are shown first
 *    (t-shirt → t-shirts, shirts, top wear …).
 * 3. If nothing shares a category, other products of the same
 *    gender are shown instead.
 */
function RecommendedProducts({ currentProduct, limit = 10 }) {
  const navigate = useNavigate();
  const trackRef = useRef(null);

  if (!currentProduct) return null;

  const currentGender = normalize(currentProduct.gender);
  const currentCategories = getTypeCategories(currentProduct);

  // 1. Same gender only (and never the product being viewed)
  const sameGender = products.filter(
    (item) =>
      String(item.id) !== String(currentProduct.id) &&
      normalize(item.gender) === currentGender
  );

  // 2. Same gender + shares a clothing category
  const sameCategory = sameGender.filter((item) =>
    getTypeCategories(item).some((category) =>
      currentCategories.includes(category)
    )
  );

  // 3. Fallback: other products of the same gender
  const recommended = (
    sameCategory.length > 0 ? sameCategory : sameGender
  ).slice(0, limit);

  if (recommended.length === 0) return null;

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
      <div className="recommended-header">
        <h2 className="recommended-title">Recommended products for you</h2>

        <div className="recommended-controls">
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => scrollTrack(-1)}
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => scrollTrack(1)}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="recommended-track" ref={trackRef}>
        {recommended.map((item) => (
          <button
            type="button"
            key={item.id}
            className="recommended-card"
            onClick={() => navigate(`/product/${item.id}`)}
          >
            <div className="recommended-image">
              <img src={item.image} alt={item.name} loading="lazy" />
            </div>

            <div className="recommended-info">
              <span className="recommended-name">{item.name}</span>

              {item.discount && (
                <span className="recommended-discount">{item.discount}</span>
              )}

              <span className="recommended-price">
                <strong>₹{Number(item.price).toFixed(2)}</strong>

                {item.oldPrice && (
                  <del>₹{Number(item.oldPrice).toFixed(2)}</del>
                )}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default RecommendedProducts;