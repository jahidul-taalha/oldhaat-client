"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import ListingForm from "@/components/ListingForm";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

function NewListingContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);

  if (user?.role !== "seller") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <StateBox
          type="error"
          title="Approved sellers only"
          message="Apply as a seller and wait for admin approval before publishing listings."
          action={<Link href="/seller/apply" className="font-medium text-amber-700">Go to seller application</Link>}
        />
      </div>
    );
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError("");
    setFieldErrors([]);
    try {
      const res = await apiRequest("/listings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success("Listing submitted for review.");
      router.push(`/listings/${res.data._id}`);
    } catch (err) {
      const message = err.message || "Could not create listing";
      setError(message);
      setFieldErrors(err.errors || []);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Create a listing</h1>
      <p className="mt-2 text-sm text-stone-600">
        New listings are submitted for admin review before appearing in the marketplace.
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
        <ListingForm onSubmit={handleSubmit} submitLabel="Submit for review" submitting={submitting} />
      </div>
    </div>
  );
}

export default function NewListingPage() {
  return (
    <ProtectedRoute>
      <NewListingContent />
    </ProtectedRoute>
  );
}
