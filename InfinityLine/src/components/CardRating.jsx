import StarRating from "./StarRating";
import { getProductStats } from "../services/reviews";
import "./CardRating.css";

// Average rating shown on a product card.
// Reads the same saved ratings as the home page and product page.
// Shows nothing until the product has at least one rating.
function CardRating({ product }) {
  const stats = getProductStats(product);

  if (stats.reviewCount === 0) return null;

  return (
    <div className="card-rating">
      <StarRating value={stats.rating} size={14} />

      <span className="card-rating-count">
        {stats.reviewCount.toLocaleString("en-IN")}
      </span>
    </div>
  );
}

export default CardRating;