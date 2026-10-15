import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import StarRating from "./StarRating";
import RatingSummary from "./RatingSummary";
import "./ReviewSection.css";

const STAR_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

function getUserKey(user) {
  return user?.email || user?.name || "";
}

function getDisplayName(user) {
  return user?.name || user?.email?.split("@")[0] || "Customer";
}

// The form is its own component so it starts with the user's
// existing review (if any) every time it opens.
function ReviewForm({ initial, onCancel, onSubmit }) {
  const [stars, setStars] = useState(initial?.stars || 0);
  const [hovered, setHovered] = useState(0);
  const [title, setTitle] = useState(initial?.title || "");
  const [text, setText] = useState(initial?.text || "");

  const shown = hovered || stars;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!stars) return;
    onSubmit({ stars, title: title.trim(), text: text.trim() });
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>{initial ? "Edit your review" : "Write a review"}</h3>

      <div className="review-field">
        <label>Overall rating</label>

        <div className="review-star-picker" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              style={{ color: star <= shown ? "#ffa41c" : "#d5d9d9" }}
              onMouseEnter={() => setHovered(star)}
              onClick={() => setStars(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
            >
              ★
            </button>
          ))}

          <span className="review-star-label">{STAR_LABELS[shown]}</span>
        </div>
      </div>

      <div className="review-field">
        <label htmlFor="review-title">Add a headline</label>
        <input
          id="review-title"
          type="text"
          maxLength={80}
          placeholder="What's most important to know?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="review-field">
        <label htmlFor="review-text">Add a written review</label>
        <textarea
          id="review-text"
          rows={4}
          maxLength={1000}
          placeholder="What did you like or dislike? How are the fit and fabric?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="review-form-actions">
        <button type="submit" className="review-submit" disabled={!stars}>
          Submit
        </button>
        <button type="button" className="review-cancel" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ReviewSection({ stats, reviews, onSaveReview }) {
  const { user, requireAuth } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [thanks, setThanks] = useState(false);

  const userKey = getUserKey(user);
  const myReview = userKey
    ? reviews.find((review) => review.userKey === userKey)
    : null;

  // Not signed in? requireAuth opens your sign-in popup,
  // then opens the form after login succeeds.
  const openForm = () => {
    setThanks(false);
    requireAuth(() => setShowForm(true));
  };

  const handleSubmit = ({ stars, title, text }) => {
    onSaveReview({
      stars,
      title,
      text,
      userName: getDisplayName(user),
      userKey,
    });
    setShowForm(false);
    setThanks(true);
  };

  return (
    <section className="review-section">
      <div className="review-left">
        {stats.reviewCount > 0 ? (
          <RatingSummary
            rating={stats.rating}
            reviewCount={stats.reviewCount}
            breakdown={stats.breakdown}
          />
        ) : (
          <div className="review-empty-summary" id="ratings">
            <h2>Customer ratings</h2>
            <StarRating value={0} size={22} />
            <p>No ratings yet</p>
          </div>
        )}

        <div className="review-cta">
          {showForm ? (
            <ReviewForm
              initial={myReview}
              onCancel={() => setShowForm(false)}
              onSubmit={handleSubmit}
            />
          ) : (
            <>
              <h3>Review this product</h3>
              <p>Share your thoughts with other customers</p>

              {thanks && (
                <p className="review-thanks">Thank you! Your review was saved.</p>
              )}

              <button type="button" className="review-open-btn" onClick={openForm}>
                {myReview ? "Edit your review" : "Write a customer review"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="review-right">
        <h2>Customer reviews</h2>

        {reviews.length === 0 ? (
          <p className="review-none">
            No written reviews yet. Be the first to review this product.
          </p>
        ) : (
          reviews.map((review) => (
            <article className="review-item" key={review.id}>
              <div className="review-author">
                <span className="review-avatar">
                  {review.userName?.charAt(0).toUpperCase()}
                </span>
                <strong>{review.userName}</strong>
              </div>

              <div className="review-head">
                <StarRating value={review.stars} size={15} />
                {review.title && <strong>{review.title}</strong>}
              </div>

              <p className="review-date">
                Reviewed on{" "}
                {new Date(review.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>

              {review.text && <p className="review-text">{review.text}</p>}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ReviewSection;