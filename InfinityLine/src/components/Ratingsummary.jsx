import StarRating from "./StarRating";
import "./Ratingsummary.css";

// breakdown = { 5: 770, 4: 282, 3: 128, 2: 64, 1: 40 }  (number of ratings per star)
function RatingSummary({ rating, reviewCount, breakdown }) {
  if (!rating || !breakdown) return null;

  const total =
    Object.values(breakdown).reduce((sum, n) => sum + n, 0) || reviewCount || 1;

  return (
    <section className="rating-summary" id="ratings">
      <h2>Customer ratings</h2>

      <div className="rating-summary-top">
        <StarRating value={rating} size={22} />
        <strong>{rating.toFixed(1)} out of 5</strong>
      </div>

      <p className="rating-summary-count">
        {(reviewCount || total).toLocaleString("en-IN")} global ratings
      </p>

      <div className="rating-bars">
        {[5, 4, 3, 2, 1].map((star) => {
          const percent = Math.round(((breakdown[star] || 0) / total) * 100);

          return (
            <div className="rating-bar-row" key={star}>
              <span className="rating-bar-label">{star} star</span>

              <div
                className="rating-bar-track"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${star} star ${percent} percent`}
              >
                <div
                  className="rating-bar-fill"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <span className="rating-bar-percent">{percent}%</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default RatingSummary;