"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

const emptyForm = { shopName: "", description: "", phone: "", location: "" };

function SellerApplyContent() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/sellers/me");
      setProfile(res.data);
      setForm({
        shopName: res.data.shopName || "",
        description: res.data.description || "",
        phone: res.data.phone || "",
        location: res.data.location || "",
      });
    } catch (err) {
      if (err.status !== 404) setError(err.message || "Could not load seller profile");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setFieldErrors([]);
    setSuccess("");
    try {
      const isUpdate = profile && profile.status === "approved";
      const res = await apiRequest(isUpdate ? "/sellers/me" : "/sellers/apply", {
        method: isUpdate ? "PATCH" : "POST",
        body: JSON.stringify(form),
      });
      setProfile(res.data);
      setSuccess(isUpdate ? "Seller profile updated." : "Application submitted for admin review.");
      await refreshUser?.();
    } catch (err) {
      setError(err.message || "Could not save seller application");
      setFieldErrors(err.errors || []);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading seller profile..." /></div>;
  }

  if (user?.role === "admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <StateBox type="empty" title="Admin account" message="Seller applications are reviewed in the admin moderation area." action={<Link href="/admin/moderation" className="font-medium text-amber-700">Open moderation</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Seller application</h1>
      <p className="mt-2 text-sm text-stone-600">
        approved sellers can publish listings. Your application is reviewed by an admin.
      </p>

      {profile && (
        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-stone-800">Application status</span>
            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
              profile.status === "approved"
                ? "bg-emerald-100 text-emerald-800"
                : profile.status === "rejected"
                  ? "bg-red-100 text-red-800"
                  : "bg-amber-100 text-amber-800"
            }`}>
              {profile.status}
            </span>
          </div>
          {profile.status === "rejected" && profile.rejectionReason && (
            <p className="mt-3 text-sm text-red-700">Reason: {profile.rejectionReason}</p>
          )}
          {profile.status === "approved" && (
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              <Link href="/listings/new" className="font-medium text-amber-700">Create a listing</Link>
              <Link href="/seller/listings" className="font-medium text-amber-700">Manage my listings</Link>
            </div>
          )}
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {success}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <p>{error}</p>
          {fieldErrors.length > 0 && (
            <ul className="mt-1 list-inside list-disc">
              {fieldErrors.map((msg) => <li key={msg}>{msg}</li>)}
            </ul>
          )}
        </div>
      )}

      {(!profile || profile.status !== "rejected") && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="shopName" className="mb-1 block text-sm font-medium text-stone-700">Shop name</label>
            <input id="shopName" required minLength={2} maxLength={80} value={form.shopName}
              onChange={(e) => setField("shopName", e.target.value)}
              className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2" />
          </div>
          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium text-stone-700">About your shop</label>
            <textarea id="description" required minLength={10} maxLength={1000} rows={4} value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-stone-700">Phone (optional)</label>
              <input id="phone" maxLength={30} value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2" />
            </div>
            <div>
              <label htmlFor="location" className="mb-1 block text-sm font-medium text-stone-700">Location (optional)</label>
              <input id="location" maxLength={120} value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2" />
            </div>
          </div>
          <button
            type="submit" disabled={submitting}
            className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-70"
          >
            {submitting ? "Saving..." : profile?.status === "approved" ? "Update profile" : "Submit application"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function SellerApplyPage() {
  return (
    <ProtectedRoute>
      <SellerApplyContent />
    </ProtectedRoute>
  );
}
