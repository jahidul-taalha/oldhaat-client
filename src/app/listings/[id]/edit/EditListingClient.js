"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ListingForm from "@/components/ListingForm";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

function EditListingContent() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);

  useEffect(() => {
    apiRequest(`/listings/${id}`)
      .then((res) => setListing(res.data))
      .catch((err) => setLoadError(err.message || "Listing not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError("");
    setFieldErrors([]);
    try {
      await apiRequest(`/listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      toast.success("Listing updated.");
      router.push(`/listings/${id}`);
    } catch (err) {
      const message = err.message || "Could not update listing";
      setError(message);
      setFieldErrors(err.errors || []);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading listing..." /></div>;
  }

  if (loadError || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <StateBox type="error" title="Listing unavailable" message={loadError} action={<Link href="/seller/listings" className="font-medium text-amber-700">Back to my listings</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href={`/listings/${id}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">
        ← Back to listing
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-stone-900">Edit listing</h1>
      <p className="mt-2 text-sm text-stone-600">
        Editing listing details sends it back for admin review. Availability changes do not require review.
      </p>

      {error && (
        <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <p>{error}</p>
          {fieldErrors.length > 0 && (
            <ul className="mt-1 list-inside list-disc">
              {fieldErrors.map((msg) => <li key={msg}>{msg}</li>)}
            </ul>
          )}
        </div>
      )}

      <div className="mt-6">
        <ListingForm initial={listing} onSubmit={handleSubmit} submitLabel="Save changes" submitting={submitting} />
      </div>
    </div>
  );
}

export default function EditListingClient() {
  return (
    <ProtectedRoute>
      <EditListingContent />
    </ProtectedRoute>
  );
}
