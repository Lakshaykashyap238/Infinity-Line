
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import StarRating from "./StarRating";
import RatingSummary from "./Ratingsummary";
import "./ReviewSection.css";

const STAR_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

function getUserKey(user) {
  return user?.email || user?.name || "";
}

function getDisplayName(user) {
  return user?.name || user?.email?.split("@")[0] || "Customer";
}

// =====================================
// REVIEW FORM
// =====================================

function ReviewForm({ initial, onCancel, onSubmit, submitting }) {
  const [stars, setStars] = useState(initial?.stars || 0);
  const [hovered, setHovered] = useState(0);
  const [title, setTitle] = useState(initial?.title || "");
  const [text, setText] = useState(initial?.text || "");

  const shown = hovered || stars;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!stars || submitting) return;

    onSubmit({
      stars,
      title: title.trim(),
      text: text.trim(),
    });
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>{initial ? "Edit your review" : "Write a review"}</h3>

      <div className="review-field">
        <label>Overall rating</label>

        <div
          className="review-star-picker"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              style={{
                color: star <= shown ? "#ffa41c" : "#d5d9d9",
              }}
              onMouseEnter={() => setHovered(star)}
              onClick={() => setStars(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
            >
              ★
            </button>
          ))}

          <span className="review-star-label">
            {STAR_LABELS[shown]}
          </span>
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
        <button
          type="submit"
          className="review-submit"
          disabled={!stars || submitting}
        >
          {submitting ? "Saving..." : "Submit"}
        </button>

        <button
          type="button"
          className="review-cancel"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// =====================================
// MAIN REVIEW SECTION
// =====================================

function ReviewSection({
  stats,
  reviews,
  onSaveReview,
  onDeleteReview,
}) {
  const { user, requireAuth } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [thanks, setThanks] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const userKey = getUserKey(user);

  const myReview = userKey
    ? reviews.find((review) => review.userKey === userKey)
    : null;

  // =====================================
  // OPEN REVIEW FORM
  // =====================================

  const openForm = () => {
    setThanks(false);
    setError("");
    setShowDeleteConfirm(false);

    requireAuth(() => setShowForm(true));
  };

  // =====================================
  // SAVE REVIEW
  // =====================================

  const handleSubmit = async ({ stars, title, text }) => {
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await onSaveReview({
        stars,
        title,
        text,
        userName: getDisplayName(user),
        userKey,
      });

      setShowForm(false);
      setShowDeleteConfirm(false);
      setThanks(true);
    } catch (error) {
      setError(error.message || "Unable to save your review.");
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // OPEN DELETE CONFIRMATION
  // =====================================

  const openDeleteConfirmation = () => {
    setError("");
    setShowDeleteConfirm(true);
  };

  // =====================================
  // DELETE REVIEW
  // =====================================

  const handleDelete = async () => {
    if (!myReview || deleting || !onDeleteReview) return;

    setDeleting(true);
    setError("");
    setThanks(false);

    try {
      await onDeleteReview();

      setShowDeleteConfirm(false);
      setShowForm(false);
    } catch (error) {
      setError(error.message || "Unable to delete your review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="review-section">

      {/* =====================================
          LEFT COLUMN
      ===================================== */}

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
              onCancel={() => {
                setShowForm(false);
                setError("");
              }}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          ) : (
            <>
              <h3>Review this product</h3>

              <p>
                Share your thoughts with other customers
              </p>

              {thanks && (
                <p className="review-thanks">
                Awesome! Your review has been saved successfully!
                </p>
              )}

              {error && (
                <p className="review-error">
                  {error}
                </p>
              )}

              {/* WRITE / EDIT REVIEW BUTTON */}

              <button
                type="button"
                className="review-open-btn"
                onClick={openForm}
              >
                {myReview
                  ? "Edit your review"
                  : "Write a customer review"}
              </button>

              {/* DELETE REVIEW BUTTON */}

              {myReview && (
                <button
                  type="button"
                  className="review-delete-btn"
                  onClick={openDeleteConfirmation}
                >
                  Delete your review
                </button>
              )}

              {/* =====================================
                  DELETE CONFIRMATION POPUP
              ===================================== */}

              {showDeleteConfirm && myReview && (
                <div className="review-delete-confirm">

                  <h4>Delete your review?</h4>

                  <p>
                    Are you sure you want to delete your review?
                    This action cannot be undone.
                  </p>

                  <div className="review-delete-actions">

                  

                    <button
                      type="button"
                      className="review-delete-confirm-btn"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      {deleting ? "Deleting..." : "Delete Review"}
                    </button>

                      <button
                      type="button"
                      className="review-delete-cancel"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </button>


                  </div>
                </div>
              )}
            </>
          )}

          {showForm && error && (
            <p className="review-error">
              {error}
            </p>
          )}

        </div>
      </div>

      {/* =====================================
          RIGHT COLUMN - CUSTOMER REVIEWS
      ===================================== */}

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

                <StarRating
                  value={review.stars}
                  size={15}
                />

                {review.title && (
                  <strong>{review.title}</strong>
                )}

              </div>

              <p className="review-date">
                Reviewed on{" "}
                {new Date(review.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>

              {review.text && (
                <p className="review-text">
                  {review.text}
                </p>
              )}

            </article>
          ))
        )}

      </div>
    </section>
  );
}

export default ReviewSection;
