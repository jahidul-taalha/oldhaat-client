"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import StateBox from "@/components/StateBox";
import { formatPrice } from "@/components/ListingCard";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function ListingDetailClient() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ averageRating: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [buying, setBuying] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: "5", comment: "" });
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [saved, setSaved] = useState(false);
  const [savingWish, setSavingWish] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [listingRes, reviewRes] = await Promise.all([
        apiRequest(`/listings/${id}`),
        apiRequest(`/reviews/listing/${id}`),
      ]);
      setListing(listingRes.data);
      setReviews(reviewRes.data?.reviews || []);
      setSummary(reviewRes.data?.summary || { averageRating: 0, count: 0 });
      setActiveImage(0);
      const availableQty = Number(listingRes.data?.quantity ?? (listingRes.data?.availability ? 1 : 0));
      setQuantity(availableQty > 0 ? 1 : 1);
    } catch (err) {
      setError(err.message || "Listing not found");
      setListing(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "buyer" || !id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/users/me/wishlist");
        const items = res.data || [];
        if (!cancelled) setSaved(items.some((item) => String(item._id) === String(id)));
      } catch {
        // ignore wishlist load errors on detail page
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated, user?.role, id]);

  const isOwner = user && listing?.sellerId === user.id;
  const canManage = isOwner || user?.role === "admin";
  const availableQty = Number(listing?.quantity ?? (listing?.availability ? 1 : 0));
  const inStock = listing?.status === "approved" && availableQty > 0;
  const canBuy = inStock && isAuthenticated && user?.role === "buyer" && !isOwner;

  const handleDelete = async () => {
    if (!window.confirm("Delete this listing?")) return;
    setDeleting(true);
    setActionError("");
    try {
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      router.push("/seller/listings");
    } catch (err) {
      const message = err.message || "Could not delete listing";
      setActionError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const handleBuy = async () => {
    if (quantity < 1 || quantity > availableQty) {
      const message = `Please select a quantity between 1 and ${availableQty}.`;
      setActionError(message);
      toast.error(message);
      return;
    }
    setBuying(true);
    setActionError("");
    try {
      const res = await apiRequest("/payments/checkout-session", {
        method: "POST",
        body: JSON.stringify({ listingId: id, quantity }),
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
        return;
      }
      throw new Error("Checkout session URL missing");
    } catch (err) {
      const message = err.message || "Could not start checkout";
      setActionError(message);
      toast.error(message);
    } finally {
      setBuying(false);
    }
  };

  const toggleWishlist = async () => {
    if (!isAuthenticated || user?.role !== "buyer") {
      toast.error("Sign in as a buyer to save listings.");
      return;
    }
    setSavingWish(true);
    try {
      if (saved) {
        await apiRequest(`/users/me/wishlist/${id}`, { method: "DELETE" });
        setSaved(false);
        toast.success("Removed from wishlist.");
      } else {
        await apiRequest(`/users/me/wishlist/${id}`, { method: "POST" });
        setSaved(true);
        toast.success("Saved to wishlist.");
      }
    } catch (err) {
      toast.error(err.message || "Could not update wishlist");
    } finally {
      setSavingWish(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewing(true);
    setReviewError("");
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({ listingId: id, rating: Number(reviewForm.rating), comment: reviewForm.comment }),
      });
      setReviewForm({ rating: "5", comment: "" });
      await load();
    } catch (err) {
      setReviewError(err.message || "Could not submit review");
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading listing..." /></div>;
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <StateBox type="error" title="Listing unavailable" message={error} action={<Link href="/" className="font-medium text-amber-700">Back to marketplace</Link>} />
      </div>
    );
  }

  const images = listing.images || [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/" className="text-sm font-medium text-amber-700 hover:text-amber-800">← Back to marketplace</Link>

      {actionError && <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</div>}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
            {images[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImage]} alt={listing.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-400">No image</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((url, idx) => (
                <button key={url} type="button" onClick={() => setActiveImage(idx)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${idx === activeImage ? "border-amber-600" : "border-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">{listing.condition?.replace("-", " ")}</span>
            {listing.category?.name && <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">{listing.category.name}</span>}
            {!inStock && listing.status === "approved" && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">Out of stock</span>}
            {inStock && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">{availableQty} available</span>}
            {listing.status !== "approved" && canManage && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium capitalize text-amber-800">{listing.status}</span>}
          </div>

          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900">{listing.title}</h1>
              <p className="mt-3 text-2xl font-semibold text-amber-700">{formatPrice(listing.price)}</p>
            </div>
            {isAuthenticated && user?.role === "buyer" && (
              <button
                type="button"
                onClick={toggleWishlist}
                disabled={savingWish}
                className={`shrink-0 rounded-md border px-3 py-2 text-sm font-medium ${saved ? "border-amber-300 bg-amber-50 text-amber-800" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"} disabled:opacity-70`}
              >
                {savingWish ? "Saving..." : saved ? "Saved" : "Save"}
              </button>
            )}
          </div>
          {(listing.location || listing.seller?.location) && <p className="mt-2 text-sm text-stone-500">Location: {listing.location || listing.seller?.location}</p>}
          <p className="mt-1 text-sm text-stone-500">
            {summary.count > 0 ? `★ ${summary.averageRating} (${summary.count} review${summary.count === 1 ? "" : "s"})` : "No reviews yet"}
          </p>

          <p className="mt-6 whitespace-pre-line leading-7 text-stone-700">{listing.description}</p>

          {listing.seller && (
            <div className="mt-8 rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-stone-500">Seller</p>
              <p className="mt-1 font-medium text-stone-900">{listing.seller.shopName}</p>
              {listing.seller.location && <p className="mt-1 text-sm text-stone-600">{listing.seller.location}</p>}
            </div>
          )}

          {listing.status === "rejected" && listing.moderationReason && canManage && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">Moderation note: {listing.moderationReason}</div>
          )}

          {listing.status === "approved" && !inStock && (
            <div className="mt-8 rounded-xl border border-stone-200 bg-stone-50 p-4">
              <p className="font-medium text-stone-900">Out of stock</p>
              <p className="mt-1 text-sm text-stone-600">This item is currently unavailable. Check back later or browse similar listings.</p>
              <Link href="/" className="mt-3 inline-flex text-sm font-medium text-amber-700 hover:text-amber-800">Browse marketplace</Link>
            </div>
          )}

          {canBuy && (
            <div className="mt-8 space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label htmlFor="buy-qty" className="mb-1 block text-sm font-medium text-stone-700">Quantity</label>
                  <input
                    id="buy-qty"
                    type="number"
                    min={1}
                    max={availableQty}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(availableQty, Math.floor(Number(e.target.value) || 1))))}
                    className="w-28 rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
                  />
                </div>
                <p className="pb-2 text-sm text-stone-500">{availableQty} available</p>
              </div>
              <button type="button" onClick={handleBuy} disabled={buying} className="w-full rounded-md bg-amber-600 px-5 py-3 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-70 sm:w-auto">
                {buying ? "Redirecting to Stripe..." : `Buy ${quantity} now with Stripe`}
              </button>
              <p className="text-xs text-stone-500">Secure checkout via Stripe. Payment is confirmed by webhook.</p>
            </div>
          )}

          {!isAuthenticated && inStock && (
            <div className="mt-8">
              <Link href="/login" className="inline-flex rounded-md bg-amber-600 px-5 py-3 text-sm font-medium text-white hover:bg-amber-700">Sign in to buy</Link>
            </div>
          )}

          {canManage && (
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/listings/${listing._id}/edit`} className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">Edit listing</Link>
              <button type="button" onClick={handleDelete} disabled={deleting} className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-70">
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="mt-12 border-t border-stone-200 pt-10">
        <h2 className="text-xl font-semibold tracking-tight text-stone-900">Reviews</h2>
        <p className="mt-1 text-sm text-stone-600">
          {summary.count > 0 ? `Average ${summary.averageRating} / 5 from ${summary.count} review(s).` : "No reviews yet."}
        </p>

        {isAuthenticated && user?.role === "buyer" && !isOwner && (
          <form onSubmit={handleReview} className="mt-6 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-stone-800">Leave a review</p>
            <p className="mt-1 text-xs text-stone-500">Available after a verified purchase.</p>
            {reviewError && <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{reviewError}</div>}
            <div className="mt-3 grid gap-3 sm:grid-cols-[140px_1fr]">
              <div>
                <label htmlFor="rating" className="mb-1 block text-sm text-stone-700">Rating</label>
                <select id="rating" value={reviewForm.rating} onChange={(e) => setReviewForm((p) => ({ ...p, rating: e.target.value }))} className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm">
                  {[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} star{r===1?"":"s"}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="comment" className="mb-1 block text-sm text-stone-700">Comment</label>
                <input id="comment" required minLength={3} maxLength={1000} value={reviewForm.comment} onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))} className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm" placeholder="How was the item?" />
              </div>
            </div>
            <button type="submit" disabled={reviewing} className="mt-3 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-70">
              {reviewing ? "Submitting..." : "Submit review"}
            </button>
          </form>
        )}

        <div className="mt-6 space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-600">No reviews yet.</div>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-stone-900">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                  <p className="text-xs text-stone-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
