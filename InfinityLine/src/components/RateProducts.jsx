import { useState } from "react";
import "./RateProduct.css";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Clickable stars: the user hovers to preview and clicks to rate.
// value = the user's current rating (0 if they haven't rated yet)
function RateProduct({ value = 0, onRate, className = "" }) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div className={`rate-product ${className}`}>
      <span className="rate-product-title">
        {value ? "Your rating" : "Rate this product"}
      </span>

      <div className="rate-product-stars" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="rate-star"
            style={{ color: star <= shown ? "#ffa41c" : "#d5d9d9" }}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onRate(star)}
            aria-label={`Rate ${star} out of 5`}
          >
            ★
          </button>
        ))}
      </div>

      <span className="rate-product-text">
        {hovered ? LABELS[hovered] : value ? `You rated ${value}/5` : ""}
      </span>
    </div>
  );
}

export default RateProduct;
