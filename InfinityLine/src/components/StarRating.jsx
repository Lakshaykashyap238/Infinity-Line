import "./StarRating.css";

const STAR_PATH =
  "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

function StarRow({ size }) {
  return (
    <span className="star-row">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

function StarRating({ value = 0, size = 18 }) {
  const rounded = Math.round(value * 2) / 2;   // Amazon rounds to nearest 0.5
  const percent = (rounded / 5) * 100;

  return (
    <span
      className="star-rating"
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      <span className="star-layer star-empty"><StarRow size={size} /></span>
      <span className="star-layer star-filled" style={{ width: `${percent}%` }}>
        <StarRow size={size} />
      </span>
    </span>
  );
}

export default StarRating;