"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { formatPrice } from "@/components/ListingCard";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

function SellerListingsContent() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/listings/mine");
      setListings(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load your listings");
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const toggleAvailability = async (listing) => {
    setActionError("");
    try {
      const res = await apiRequest(`/listings/${listing._id}`, {
        method: "PATCH",
        body: JSON.stringify({ availability: !listing.availability }),
      });
      setListings((prev) => prev.map((l) => (l._id === listing._id ? res.data : l)));
      toast.success(res.data?.availability ? "Listing marked available." : "Listing marked unavailable.");
    } catch (err) {
      const message = err.message || "Could not update availability";
      setActionError(message);
      toast.error(message);
    }
  };

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"?`)) return;
    setActionError("");
    try {
      await apiRequest(`/listings/${listing._id}`, { method: "DELETE" });
      setListings((prev) => prev.filter((l) => l._id !== listing._id));
      toast.success("Listing deleted.");
    } catch (err) {
      const message = err.message || "Could not delete listing";
      setActionError(message);
      toast.error(message);
    }
  };

  if (user?.role !== "seller") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <StateBox
          type="error"
          title="Seller access required"
          message="Only approved sellers can manage listings."
          action={<Link href="/seller/apply" className="font-medium text-amber-700">Seller application</Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">My listings</h1>
          <p className="mt-1 text-sm text-stone-600">Manage your items, stock, availability and moderation status.</p>
        </div>
        <Link
          href="/listings/new"
          className="inline-flex items-center justify-center rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
        >
          Create listing
        </Link>
      </div>

      {actionError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <StateBox type="loading" title="Loading your listings..." />
        ) : error ? (
          <StateBox type="error" title="Could not load listings" message={error} action={
            <button type="button" onClick={load} className="rounded-md bg-amber-600 px-4 py-2 text-sm text-white">Retry</button>
          } />
        ) : listings.length === 0 ? (
          <StateBox type="empty" title="No listings yet" message="Create your first listing to get started." action={
            <Link href="/listings/new" className="font-medium text-amber-700">Create a listing</Link>
          } />
        ) : (
          <div className="space-y-3">
            {listings.map((listing) => {
              const stock = typeof listing.quantity === "number" ? listing.quantity : (listing.availability ? 1 : 0);
              return (
              <div key={listing._id} className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-stone-100">
                  {listing.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/listings/${listing._id}`} className="font-medium text-stone-900 hover:text-amber-700">
                      {listing.title}
                    </Link>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                      listing.status === "approved" ? "bg-emerald-100 text-emerald-800" :
                      listing.status === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                    }`}>{listing.status}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                      {stock > 0 ? `Stock: ${stock}` : "Out of stock"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{formatPrice(listing.price)} • {listing.category?.name || "No category"}</p>
                  {listing.status === "rejected" && listing.moderationReason && (
                    <p className="mt-1 text-xs text-red-700">Reason: {listing.moderationReason}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/listings/${listing._id}/edit`} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50">Edit</Link>
                  <button
                    type="button" onClick={() => toggleAvailability(listing)}
                    className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    {listing.availability ? "Mark unavailable" : "Mark available"}
                  </button>
                  <button
                    type="button" onClick={() => remove(listing)}
                    className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );})}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SellerListingsPage() {
  return (
    <ProtectedRoute allowedRoles={["seller", "admin"]}>
      <SellerListingsContent />
    </ProtectedRoute>
  );
}
