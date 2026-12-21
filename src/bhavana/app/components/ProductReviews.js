'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

function reviewStars(rating) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return `${'★'.repeat(value)}${'☆'.repeat(5 - value)}`;
}

export default function ProductReviews({ product, reviews: initialReviews = [] }) {
  const { auth } = useStore();
  const [reviews, setReviews] = useState(initialReviews);
  const [canReview, setCanReview] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.GetBhavanaProductReviews(product.slug, auth?.token)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not load reviews.');
        if (active) {
          setReviews(result.reviews || []);
          setCanReview(Boolean(result.canReview));
          setUserReview(result.customerReview || null);
          if (result.customerReview) {
            setRating(Number(result.customerReview.rating) || 0);
            setMessage(result.customerReview.message || '');
            setReviewFormOpen(false);
          }
          setError('');
        }
      })
      .catch((loadError) => { if (active) setError(loadError.message || 'Could not load reviews.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [product.slug, auth?.token]);
  const ratedReviews = reviews.filter((review) => Number(review.rating) > 0);
  const averageRating = ratedReviews.length
    ? (ratedReviews.reduce((total, review) => total + Number(review.rating), 0) / ratedReviews.length).toFixed(1)
    : null;

  async function submitReview(event) {
    event.preventDefault();
    if (!rating || !message.trim() || !auth?.token) return;
    setSaving(true);
    setFeedback('');
    setError('');
    try {
      const response = await api.SaveBhavanaProductReview(product.slug, { rating, message: message.trim() }, auth.token);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not submit your review.');
      setReviews((current) => [result.review, ...current.filter((review) => review.id !== result.review.id)]);
      setUserReview(result.review);
      setCanReview(true);
      setFeedback(result.updated ? 'Your review has been updated.' : 'Thanks for sharing your review.');
      setReviewFormOpen(false);
    } catch (submitError) {
      setError(submitError.message || 'Could not submit your review.');
    } finally {
      setSaving(false);
    }
  }

  return <section className="product-reviews section-wrap" aria-labelledby="product-reviews-heading">
    <div className="product-reviews-heading">
      <div><p className="product-kicker">YOUR BHAVANA EXPERIENCE</p><h2 id="product-reviews-heading">Ratings &amp; <em>reviews</em></h2></div>
      {averageRating && <div className="product-review-summary"><b>{averageRating}</b><span className="product-review-stars">{reviewStars(Math.round(Number(averageRating)))}</span><small>{ratedReviews.length} {ratedReviews.length === 1 ? 'rating' : 'ratings'}</small></div>}
    </div>

    {canReview && !userReview && <button className="product-review-open" type="button" onClick={() => setReviewFormOpen((open) => !open)}>{reviewFormOpen ? 'Close review form' : 'Write a review'} <span>{reviewFormOpen ? '−' : '↗'}</span></button>}

    {reviews.length ? <div className="product-review-list">{reviews.map((review) => {
      const reviewDate = review.createdAt ? new Date(review.createdAt) : null;
      const hasValidDate = reviewDate && Number.isFinite(reviewDate.getTime());
      const isCustomerReview = userReview && review.id === userReview.id;
      return <article className="product-review-card" key={review.id || `${review.name}-${review.createdAt}-${review.message}`}>
        <div className="product-review-rating-row">{Number(review.rating) > 0 && <span className="product-review-stars" aria-label={`${review.rating} out of 5 stars`}>{reviewStars(review.rating)}</span>}{isCustomerReview && <button className="product-review-edit" type="button" aria-label="Edit your review" title="Edit your review" onClick={() => setReviewFormOpen(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button>}</div>
        <blockquote>{review.message}</blockquote>
        <p><b>{review.name || 'Customer'}</b>{review.verifiedPurchase && <small className="product-review-verified">Verified buyer</small>}{hasValidDate && <time dateTime={reviewDate.toISOString()}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(reviewDate)}</time>}</p>
      </article>;
    })}</div> : <p className="product-reviews-empty">No reviews for this product yet.</p>}

    {canReview && reviewFormOpen ? <form className="product-review-form" onSubmit={submitReview}>
      <h3>{userReview ? 'Update your review' : `Rate ${product.name}`}</h3>
      <fieldset><legend>Your rating</legend><div className="product-rating-picker">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= rating ? 'selected' : ''} aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={rating === value} onClick={() => setRating(value)}>★</button>)}</div></fieldset>
      <label>Your review<textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} maxLength={1200} required placeholder={`What did you think of ${product.name}?`} /></label>
      {error && <p className="product-review-error" role="alert">{error}</p>}{feedback && <p className="product-review-success" role="status">{feedback}</p>}
      <button className="primary-button" type="submit" disabled={saving || !rating || !message.trim()}>{saving ? 'Submitting…' : 'Submit review'} <span>↗</span></button>
    </form> : auth?.token && !loading && <p className="product-review-gate">Only customers with a paid order for this product can leave a rating and review.</p>}
    {loading && <p className="product-reviews-empty">Checking purchase eligibility…</p>}
  </section>;
}
