
import { useEffect, useMemo, useState } from "react";
import { Star, MessageSquare, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

function StarRating({ rating = 0, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(star)}
          className={
            interactive
              ? "rounded-sm transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              : "cursor-default"
          }
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <Star
            size={interactive ? 25 : 17}
            className={
              star <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );
}

function formatDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProductReviews({ product }) {
  const storageKey = `uniqueco-reviews-${product?.slug || product?.id}`;

  const [reviews, setReviews] = useState([]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [rating, setRating] = useState(0);
  const [sortBy, setSortBy] = useState("newest");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!product?.id && !product?.slug) return;

    try {
      const savedReviews = localStorage.getItem(storageKey);
      const parsedReviews = savedReviews ? JSON.parse(savedReviews) : [];

      setReviews(Array.isArray(parsedReviews) ? parsedReviews : []);
    } catch {
      setReviews([]);
    }
  }, [storageKey, product?.id, product?.slug]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return Number(product?.rating) || 0;

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return total / reviews.length;
  }, [reviews, product?.rating]);

  const ratingBreakdown = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((review) => review.rating === star).length,
      })),
    [reviews]
  );

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];

    if (sortBy === "highest") {
      return copy.sort((a, b) => b.rating - a.rating);
    }

    if (sortBy === "lowest") {
      return copy.sort((a, b) => a.rating - b.rating);
    }

    return copy.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [reviews, sortBy]);

  function persistReviews(nextReviews) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextReviews));
      setReviews(nextReviews);
      return true;
    } catch {
      toast.error("Could not save your review in this browser.");
      return false;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!reviewerName.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error("Please select a star rating.");
      return;
    }

    if (reviewTitle.trim().length < 3) {
      toast.error("Your review title must contain at least 3 characters.");
      return;
    }

    if (reviewComment.trim().length < 10) {
      toast.error("Your review must contain at least 10 characters.");
      return;
    }

    if (reviewComment.trim().length > 1500) {
      toast.error("Your review cannot exceed 1,500 characters.");
      return;
    }

    setIsSubmitting(true);

    const newReview = {
      id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: reviewerName.trim(),
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      rating,
      createdAt: new Date().toISOString(),
    };

    const saved = persistReviews([newReview, ...reviews]);

    if (saved) {
      setReviewerName("");
      setReviewTitle("");
      setReviewComment("");
      setRating(0);
      toast.success("Your review has been added!");
    }

    setIsSubmitting(false);
  }

  function handleDelete(reviewId) {
    const nextReviews = reviews.filter((review) => review.id !== reviewId);

    if (persistReviews(nextReviews)) {
      toast.success("Review removed from this browser.");
    }
  }

  return (
    <section className="mt-12 space-y-8 border-t border-gray-200 pt-10">
      <div>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-[#155EEF]" />
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
            Customer Reviews
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Share your experience with this product and help other shoppers.
        </p>
      </div>

      <div className="grid gap-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 md:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col items-center justify-center rounded-xl bg-blue-50 p-6 text-center">
          <p className="text-sm font-medium text-gray-600">
            {reviews.length > 0 ? "Customer review average" : "Product rating"}
          </p>

          <p className="mt-2 text-5xl font-bold text-[#0B1F3A]">
            {averageRating.toFixed(1)}
            <span className="text-xl text-gray-500">/5</span>
          </p>

          <div className="mt-3">
            <StarRating rating={Math.round(averageRating)} />
          </div>

          <p className="mt-3 text-sm text-gray-500">
            {reviews.length > 0
              ? `${reviews.length} written review${reviews.length === 1 ? "" : "s"} on this browser`
              : "No written reviews have been submitted on this browser yet."}
          </p>

          {reviews.length === 0 && Number(product?.reviews) > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              Product listing count: {product.reviews}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-[#0B1F3A]">
            Rating breakdown
          </h3>

          {ratingBreakdown.map(({ star, count }) => {
            const percentage =
              reviews.length > 0 ? (count / reviews.length) * 100 : 0;

            return (
              <div key={star} className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-sm text-gray-600">
                  {star} star
                </span>

                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-6 text-right text-sm text-gray-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <h3 className="text-xl font-bold text-[#0B1F3A]">
          Write a review
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Tell other customers what you think about this product.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="review-name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Your name
            </label>

            <Input
              id="review-name"
              value={reviewerName}
              onChange={(event) => setReviewerName(event.target.value)}
              placeholder="Enter your name"
              maxLength={80}
              autoComplete="name"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Your rating
            </label>

            <div className="flex items-center gap-3">
              <StarRating
                rating={rating}
                interactive
                onChange={setRating}
              />

              <span className="text-sm text-gray-500">
                {rating === 0
                  ? "Select a rating"
                  : `${rating} out of 5`}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-title"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Review title
            </label>

            <Input
              id="review-title"
              value={reviewTitle}
              onChange={(event) => setReviewTitle(event.target.value)}
              placeholder="Summarize your experience"
              maxLength={120}
              required
            />
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Your review
            </label>

            <Textarea
              id="review-comment"
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              placeholder="What did you like or dislike about this product?"
              rows={5}
              maxLength={1500}
              required
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {reviewComment.length}/1500 characters
            </p>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#155EEF] hover:bg-[#104BC4] sm:w-auto"
          >
            <Send className="mr-2 h-4 w-4" />
            {isSubmitting ? "Submitting..." : "Submit review"}
          </Button>
        </form>
      </div>

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="text-xl font-bold text-[#0B1F3A]">
            Written reviews ({reviews.length})
          </h3>

          {reviews.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="review-sort" className="text-sm text-gray-600">
                Sort by
              </label>

              <select
                id="review-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Newest</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </div>
          )}
        </div>

        {sortedReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 px-5 py-10 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-gray-300" />

            <h4 className="mt-3 font-semibold text-gray-700">
              No written reviews yet
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Be the first to share your experience with this product.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-[#155EEF]">
                      {review.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-[#0B1F3A]">
                          {review.name}
                        </p>

                        <Badge variant="secondary" className="text-xs">
                          Browser review
                        </Badge>
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-gray-400 hover:text-red-600"
                    onClick={() => handleDelete(review.id)}
                    aria-label={`Delete review by ${review.name}`}
                    title="Remove this review from this browser"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-4">
                  <StarRating rating={review.rating} />

                  <h4 className="mt-3 font-semibold text-[#0B1F3A]">
                    {review.title}
                  </h4>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                    {review.comment}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
