import React from 'react';
import './ReviewModal.css'; // Create this CSS file

const ReviewModal = ({ site, onClose }) => {
  if (!site) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const rating = e.target.rating.value;
    const text = e.target.text.value;
    console.log('Submitting review:', { siteId: site._id, rating, text });
    // Add API call to submit review (e.g., api.post('/reviews', { siteId, rating, text }))
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Write a Review for {site.name}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Rating (1-5):
            <input type="number" name="rating" min="1" max="5" required />
          </label>
          <label>
            Review:
            <textarea name="text" required />
          </label>
          <button type="submit">Submit Review</button>
          <button type="button" onClick={onClose}>Cancel</button>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;