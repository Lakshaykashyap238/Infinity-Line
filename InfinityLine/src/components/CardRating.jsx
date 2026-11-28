
import StarRating from "./StarRating";
import { useProductStats } from "../services/reviews";
import "./CardRating.css";

function CardRating({ product }) {
  const stats = useProductStats(product);

  if (!stats.reviewCount) return null;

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
