"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

function AdminReviewsContent() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/reviews/admin");
        if (!cancelled) setReviews(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load reviews");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const remove = async (review) => {
    if (!window.confirm("Remove this review? This action cannot be undone.")) return;
    setBusyId(review._id);
    try {
      await apiRequest(`/reviews/${review._id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((r) => r._id !== review._id));
      toast.success("Review removed.");
    } catch (err) {
      toast.error(err.message || "Could not remove review");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Review management</h1>
        <p className="mt-1 text-sm text-stone-600">Review marketplace feedback and remove inappropriate reviews.</p>
      </div>

      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading reviews..." /> : error ? <StateBox type="error" title="Could not load reviews" message={error} /> : reviews.length === 0 ? <StateBox type="empty" title="No reviews found" /> : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div key={review._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-medium text-stone-900">{review.listingTitle || "Listing"}</p>
                    <p className="mt-1 text-sm text-stone-600">By: {review.buyerName || review.buyerEmail || "Buyer"} {review.buyerEmail ? `(${review.buyerEmail})` : ""}</p>
                    <p className="mt-1 text-sm text-stone-700">{"★".repeat(Number(review.rating) || 0)}{"☆".repeat(Math.max(0, 5 - (Number(review.rating) || 0)))} <span className="text-stone-500">({review.rating}/5)</span></p>
                    <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
                    <p className="mt-2 text-xs text-stone-500">{review.createdAt ? new Date(review.createdAt).toLocaleString() : ""}</p>
                  </div>
                  <button type="button" disabled={busyId === review._id} onClick={() => remove(review)} className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-70">
                    {busyId === review._id ? "Removing..." : "Remove review"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminReviewsContent />
    </ProtectedRoute>
  );
}
