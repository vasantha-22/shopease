"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
};

type Review = {
  _id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
};

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={`text-xl ${star <= Math.round(rating) ? "text-amber-400" : "text-slate-300"}`}>
          ★
        </span>
      ))}
    </div>
  );
}

function StarInput({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className={`text-2xl transition hover:scale-110 ${star <= (hover || value) ? "text-amber-400" : "text-slate-300"}`}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function ProductClient({ product, id }: { product: Product | null; id: string }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user, loading: authLoading } = useAuth();
  const [addedToCart, setAddedToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  useEffect(() => {
    async function loadReviews() {
      if (!id) return;
      setReviewsLoading(true);
      setReviewsError("");
      try {
        const response = await fetch(`/api/products/${id}/reviews`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }

        const data: { success: boolean; reviews?: Review[]; averageRating?: number; totalReviews?: number; message?: string } = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Unable to load reviews");
        }

        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      } catch (err) {
        setReviewsError(err instanceof Error ? err.message : "Unable to load reviews.");
      } finally {
        setReviewsLoading(false);
      }
    }

    loadReviews();
  }, [id]);

  function resetReviewForm() {
    setReviewRating(0);
    setReviewComment("");
    setReviewError("");
    setReviewSuccess("");
    setEditingReviewId(null);
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!id) return;

    if (!reviewRating) {
      setReviewError("Please select a rating.");
      return;
    }

    if (!reviewComment.trim() || reviewComment.trim().length < 10) {
      setReviewError("Review must be at least 10 characters.");
      return;
    }

    setReviewSubmitting(true);

    try {
      const response = await fetch(`/api/products/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() }),
      });

      const data: { success: boolean; message?: string } = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit review.");
      }

      setReviewSuccess(editingReviewId ? "Review updated." : "Review submitted.");
      resetReviewForm();

      const reloadResponse = await fetch(`/api/products/${id}/reviews`);
      const reloadData: { success: boolean; reviews?: Review[]; averageRating?: number; totalReviews?: number } = await reloadResponse.json();
      if (reloadData.success) {
        setReviews(reloadData.reviews || []);
        setAverageRating(reloadData.averageRating || 0);
        setTotalReviews(reloadData.totalReviews || 0);
      }
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Unable to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  function startEdit(review: Review) {
    setEditingReviewId(review._id);
    setReviewRating(review.rating);
    setReviewComment(review.comment);
    setReviewError("");
    setReviewSuccess("");
  }

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
          <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
          <h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-950">Product Not Found</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">This product could not be found.</p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-slate-800"
          >
            Back to Products
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
      <section className="mx-auto grid w-full max-w-5xl gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10 lg:grid-cols-2 lg:items-center">
        <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-3xl bg-slate-100 p-8">
          {product.image ? (
            <img src={product.image} alt={product.name} className="max-h-96 w-full object-contain" />
          ) : (
            <span className="text-slate-400">No image</span>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-600">{product.category}</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">{product.name}</h1>
          <p className="mt-6 text-base leading-7 text-slate-600">{product.description}</p>
          <p className="mt-8 text-3xl font-semibold text-slate-950">₹{product.price.toLocaleString("en-IN")}</p>
          <p className="mt-3 text-sm text-slate-500">
            {product.stock === 0 ? "Out of Stock" : product.stock <= 5 ? `Low Stock · Only ${product.stock} left` : `In Stock · ${product.stock} available`}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center rounded-full border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                disabled={product.stock === 0 || quantity === 1}
                aria-label="Decrease quantity"
                className="px-4 py-3 text-lg text-slate-600 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                -
              </button>
              <span className="min-w-10 text-center text-sm font-semibold text-slate-950">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))}
                disabled={product.stock === 0 || quantity >= product.stock}
                aria-label="Increase quantity"
                className="px-4 py-3 text-lg text-slate-600 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                for (let index = 0; index < quantity; index += 1) {
                  addToCart(product);
                }
                setAddedToCart(true);
              }}
              disabled={product.stock === 0}
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
            >
              <span className={isInWishlist(product._id) ? "text-red-500" : "text-slate-400"} aria-hidden="true">
                {isInWishlist(product._id) ? "♥" : "♡"}
              </span>
              <span className="ml-2">{isInWishlist(product._id) ? "Saved" : "Save"}</span>
            </button>
          </div>
          {addedToCart && (
            <p className="mt-3 text-sm font-semibold text-emerald-700">
              Added to Cart
            </p>
          )}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
            >
              Continue Shopping
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              View Cart
            </Link>
          </div>
          <Link
            href="/#products"
            className="mt-4 inline-flex text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            Back to Products
          </Link>
        </div>
      </section>

      <section className="mx-auto mt-10 w-full max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Reviews</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Customer Reviews</h2>
          </div>
          <div className="flex items-center gap-3">
            <StarDisplay rating={averageRating} />
            <span className="text-sm font-semibold text-slate-700">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-slate-500">
              ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>

        {reviewsLoading && (
          <p className="mt-8 text-sm text-slate-500">Loading reviews...</p>
        )}

        {reviewsError && (
          <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {reviewsError}
          </div>
        )}

        {!reviewsLoading && !reviewsError && totalReviews === 0 && (
          <p className="mt-8 text-sm text-slate-500">No reviews yet. Be the first to review this product.</p>
        )}

        {!reviewsLoading && !reviewsError && reviews.length > 0 && (
          <div className="mt-8 divide-y divide-slate-200">
            {reviews.map((review) => (
              <article key={review._id} className="py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{review.reviewerName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {review.updatedAt !== review.createdAt && " (edited)"}
                    </p>
                  </div>
                  <StarDisplay rating={review.rating} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{review.comment}</p>
                {review.isOwner && !editingReviewId && (
                  <button
                    type="button"
                    onClick={() => startEdit(review)}
                    className="mt-3 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
                  >
                    Edit Review
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        {!authLoading && (
          <div className="mt-10">
            {user ? (
              <form onSubmit={submitReview} className="space-y-5">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">
                  {editingReviewId ? "Edit Your Review" : "Write a Review"}
                </p>
                <div>
                  <span className="text-sm font-medium text-slate-700">Your Rating</span>
                  <div className="mt-2">
                    <StarInput value={reviewRating} onChange={setReviewRating} />
                  </div>
                </div>
                <label className="block text-sm font-medium text-slate-700">
                  Your Review
                 <textarea
                   required
                   minLength={10}
                   maxLength={1000}
                   rows={4}
                   value={reviewComment}
                   onChange={(event) => setReviewComment(event.target.value)}
                   className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                   placeholder="Share your experience with this product..."
                 />
                </label>
                {reviewError && (
                  <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{reviewError}</p>
                )}
                {reviewSuccess && (
                  <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{reviewSuccess}</p>
                )}
                <div className="flex gap-3">
                  <button
                    disabled={reviewSubmitting}
                    className="rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:bg-slate-400"
                    type="submit"
                  >
                    {reviewSubmitting ? "Submitting..." : editingReviewId ? "Update Review" : "Submit Review"}
                  </button>
                  {editingReviewId && (
                    <button
                      type="button"
                      onClick={resetReviewForm}
                      className="rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm text-slate-600">Please log in to write a review.</p>
                <Link
                  href="/login"
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Login to Review
                </Link>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
