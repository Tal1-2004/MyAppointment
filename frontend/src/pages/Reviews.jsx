import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import "./Reviews.css";

function Reviews() {
  const { appointmentId } = useParams();
  const [searchParams] = useSearchParams();

  // Review token që vjen nga email-i
  const reviewToken = searchParams.get("token");

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!reviewToken) {
      setMessage("This review link is invalid.");
      return;
    }

    if (rating === 0) {
      setMessage("Please select a rating.");
      return;
    }

    if (!comment.trim()) {
      setMessage("Please write a comment.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        "http://localhost:5000/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            appointmentId,
            reviewToken,
            rating,
            comment: comment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Could not submit review."
        );
        return;
      }

      setMessage("Thank you! Your review was submitted successfully.");
      setSubmitted(true);

      setRating(0);
      setHoverRating(0);
      setComment("");
    } catch (error) {
      console.error("Submit review error:", error);

      setMessage("Cannot connect to the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="review-page">
      <div className="review-card">
        <div className="review-icon">★</div>

        <h1>Write a Review</h1>

        <p className="review-subtitle">
          Share your experience and help other patients.
        </p>

        {!reviewToken ? (
          <p className="review-message">
            This review link is invalid.
          </p>
        ) : submitted ? (
          <div className="review-success">
            <h2>Thank you!</h2>

            <p>
              Your review has been submitted successfully.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="review-section">
              <label>Your rating</label>

              <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    className={
                      star <= (hoverRating || rating)
                        ? "star active"
                        : "star"
                    }
                    onClick={() => setRating(star)}
                    onMouseEnter={() =>
                      setHoverRating(star)
                    }
                    onMouseLeave={() =>
                      setHoverRating(0)
                    }
                  >
                    ★
                  </button>
                ))}
              </div>

              {rating > 0 && (
                <span className="rating-text">
                  {rating} out of 5
                </span>
              )}
            </div>

            <div className="review-section">
              <label htmlFor="comment">
                Your review
              </label>

              <textarea
                id="comment"
                value={comment}
                onChange={(e) =>
                  setComment(e.target.value)
                }
                placeholder="Tell us about your experience..."
                maxLength={500}
                rows={6}
              />

              <div className="character-count">
                {comment.length}/500
              </div>
            </div>

            {message && (
              <p className="review-message">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="submit-review-btn"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Reviews;