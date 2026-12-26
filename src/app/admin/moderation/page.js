"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { formatPrice } from "@/components/ListingCard";
import { apiRequest } from "@/lib/api";

function AdminModerationContent() {
  const [applications, setApplications] = useState([]);
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [reasonById, setReasonById] = useState({});
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "" });
  const [categoryBusy, setCategoryBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [apps, items, cats] = await Promise.all([
        apiRequest("/sellers/applications?status=pending"),
        apiRequest(`/listings/admin${statusFilter ? `?status=${statusFilter}` : ""}`),
        apiRequest("/categories"),
      ]);
      setApplications(apps.data || []);
      setListings(items.data || []);
      setCategories(cats.data || []);
    } catch (err) {
      setError(err.message || "Could not load moderation data");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const decideSeller = async (id, decision) => {
    setActionError("");
    try {
      const body = decision === "reject" ? { decision, reason: reasonById[`s-${id}`] || "" } : { decision };
      await apiRequest(`/sellers/applications/${id}/decision`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setActionError(err.message || "Could not review application");
    }
  };

  const moderateListing = async (id, status) => {
    setActionError("");
    try {
      const body = status === "rejected" ? { status, reason: reasonById[`l-${id}`] || "" } : { status };
      await apiRequest(`/listings/${id}/moderation`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setListings((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      setActionError(err.message || "Could not moderate listing");
    }
  };

  const createCategory = async (e) => {
    e.preventDefault();
    setCategoryBusy(true);
    setActionError("");
    try {
      await apiRequest("/categories", {
        method: "POST",
        body: JSON.stringify(categoryForm),
      });
      setCategoryForm({ name: "", description: "" });
      await load();
    } catch (err) {
      setActionError(err.message || "Could not create category");
    } finally {
      setCategoryBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Admin moderation</h1>
      <p className="mt-1 text-sm text-stone-600">Review seller applications, moderate listings and manage categories.</p>

      {actionError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8"><StateBox type="loading" title="Loading moderation data..." /></div>
      ) : (
        <div className="mt-8 space-y-10">
          <section>
            <h2 className="text-lg font-semibold text-stone-900">Pending seller applications ({applications.length})</h2>
            <div className="mt-4">
              {applications.length === 0 ? (
                <StateBox type="empty" title="No pending applications" />
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-medium text-stone-900">{app.shopName}</p>
                          <p className="mt-1 text-sm text-stone-600">{app.description}</p>
                          <p className="mt-1 text-xs text-stone-500">
                            {app.phone || "No phone"} {app.location ? `· ${app.location}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 sm:w-72">
                          <input
                            type="text" value={reasonById[`s-${app._id}`] || ""}
                            onChange={(e) => setReasonById((prev) => ({ ...prev, [`s-${app._id}`]: e.target.value }))}
                            placeholder="Rejection reason (required to reject)"
                            className="rounded-md border border-stone-300 px-3 py-1.5 text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button" onClick={() => decideSeller(app._id, "approve")}
                              className="flex-1 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              type="button" onClick={() => decideSeller(app._id, "reject")}
                              className="flex-1 rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-stone-900">Listing moderation</h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter listings by status"
                className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="">All statuses</option>
              </select>
            </div>
            <div className="mt-4">
              {listings.length === 0 ? (
                <StateBox type="empty" title="No listings in this status" />
              ) : (
                <div className="space-y-3">
                  {listings.map((listing) => (
                    <div key={listing._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex gap-3">
                          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md bg-stone-100">
                            {listing.images?.[0] && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div>
                            <Link href={`/listings/${listing._id}`} className="font-medium text-stone-900 hover:text-amber-700">
                              {listing.title}
                            </Link>
                            <p className="mt-1 text-sm text-stone-600">
                              {formatPrice(listing.price)} · {listing.category?.name || "No category"} · {listing.seller?.shopName || "Unknown seller"}
                            </p>
                            <p className="mt-1 text-xs text-stone-500 capitalize">Status: {listing.status}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 sm:w-72">
                          <input
                            type="text" value={reasonById[`l-${listing._id}`] || ""}
                            onChange={(e) => setReasonById((prev) => ({ ...prev, [`l-${listing._id}`]: e.target.value }))}
                            placeholder="Rejection reason (required to reject)"
                            className="rounded-md border border-stone-300 px-3 py-1.5 text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button" onClick={() => moderateListing(listing._id, "approved")}
                              className="flex-1 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              type="button" onClick={() => moderateListing(listing._id, "rejected")}
                              className="flex-1 rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-stone-900">Categories ({categories.length})</h2>
            <form onSubmit={createCategory} className="mt-4 grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-3">
              <input
                type="text" required minLength={2} maxLength={60} placeholder="Category name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                className="rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                type="text" maxLength={300} placeholder="Description (optional)"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                className="rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
              <button
                type="submit" disabled={categoryBusy}
                className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-70"
              >
                {categoryBusy ? "Adding..." : "Add category"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default function AdminModerationPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminModerationContent />
    </ProtectedRoute>
  );
}
