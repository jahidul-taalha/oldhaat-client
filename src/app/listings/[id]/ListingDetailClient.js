"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import StateBox from "@/components/StateBox";
import { formatPrice } from "@/components/ListingCard";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function ListingDetailClient() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/listings/${id}`);
      setListing(res.data);
      setActiveImage(0);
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

  const isOwner = user && listing?.sellerId === user.id;
  const canManage = isOwner || user?.role === "admin";

  const handleDelete = async () => {
    if (!window.confirm("Delete this listing?")) return;
    setDeleting(true);
    setActionError("");
    try {
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      router.push("/seller/listings");
    } catch (err) {
      setActionError(err.message || "Could not delete listing");
    } finally {
      setDeleting(false);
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
      <Link href="/" className="text-sm font-medium text-amber-700 hover:text-amber-800">
        ← Back to marketplace
      </Link>

      {actionError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </div>
      )}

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
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${
                    idx === activeImage ? "border-amber-600" : "border-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">
              {listing.condition?.replace("-", " ")}
            </span>
            {listing.category?.name && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
                {listing.category.name}
              </span>
            )}
            {!listing.availability && (
              <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-medium text-stone-700">
                Unavailable
              </span>
            )}
            {listing.status !== "approved" && canManage && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium capitalize text-amber-800">
                {listing.status}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900">
            {listing.title}
          </h1>
          <p className="mt-3 text-2xl font-semibold text-amber-700">{formatPrice(listing.price)}</p>

          <p className="mt-6 whitespace-pre-line leading-7 text-stone-700">{listing.description}</p>

          {listing.seller && (
            <div className="mt-8 rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-stone-500">Seller</p>
              <p className="mt-1 font-medium text-stone-900">{listing.seller.shopName}</p>
              {listing.seller.location && (
                <p className="mt-1 text-sm text-stone-600">{listing.seller.location}</p>
              )}
            </div>
          )}

          {listing.status === "rejected" && listing.moderationReason && canManage && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Moderation note: {listing.moderationReason}
            </div>
          )}

          {canManage && (
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/listings/${listing._id}/edit`}
                className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                Edit listing
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-70"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
