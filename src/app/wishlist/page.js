"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { formatPrice } from "@/components/ListingCard";
import { apiRequest } from "@/lib/api";

function WishlistContent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/users/me/wishlist");
        if (!cancelled) setItems(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load wishlist");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const remove = async (listingId) => {
    try {
      await apiRequest(`/users/me/wishlist/${listingId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i._id !== listingId));
      toast.success("Removed from wishlist.");
    } catch (err) {
      toast.error(err.message || "Could not remove item");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">My wishlist</h1>
        <p className="mt-1 text-sm text-stone-600">Saved listings you want to revisit.</p>
      </div>

      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading wishlist..." /> : error ? <StateBox type="error" title="Could not load wishlist" message={error} /> : items.length === 0 ? <StateBox type="empty" title="No saved listings" message="Save listings you like and they will appear here." action={<Link href="/" className="font-medium text-amber-700">Browse marketplace</Link>} /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((listing) => (
              <div key={listing._id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <Link href={`/listings/${listing._id}`} className="block">
                  <div className="aspect-[4/3] bg-stone-100">
                    {listing.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
                    ) : <div className="flex h-full items-center justify-center text-sm text-stone-400">No image</div>}
                  </div>
                </Link>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/listings/${listing._id}`} className="line-clamp-2 font-semibold text-stone-900 hover:text-amber-700">{listing.title}</Link>
                    <span className="shrink-0 text-sm font-semibold text-amber-800">{formatPrice(listing.price)}</span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500 capitalize">{listing.condition?.replace("-", " ") || "Used"}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <Link href={`/listings/${listing._id}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">View</Link>
                    <button type="button" onClick={() => remove(listing._id)} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <WishlistContent />
    </ProtectedRoute>
  );
}
