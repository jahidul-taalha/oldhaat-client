"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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
      const res = await apiRequest(`/sellers/applications/${id}/decision`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      const updated = res.data;
      setApplications((prev) => prev.filter((a) => a._id !== id));
      if (updated?._id) {
        // keep local state consistent if this list is ever reused
        setApplications((prev) => prev.map((a) => (a._id === id ? updated : a)).filter((a) => a._id !== id));
      }
      toast.success(decision === "approve" ? "Seller application approved." : "Seller application rejected.");
    } catch (err) {
      const message = err.message || "Could not review application";
      setActionError(message);
      toast.error(message);
    }
  };

  const moderateListing = async (id, status) => {
    setActionError("");
    try {
      const body = status === "rejected" ? { status, reason: reasonById[`l-${id}`] || "" } : { status };
      const res = await apiRequest(`/listings/${id}/moderation`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      const updated = res.data;
      setListings((prev) => {
        const next = prev.map((l) => (l._id === id ? { ...l, ...updated } : l));
        // If a status filter is active, remove items that no longer belong in it.
        if (statusFilter && updated?.status && updated.status !== statusFilter) {
          return next.filter((l) => l._id !== id);
        }
        return next;
      });
      toast.success(status === "approved" ? "Listing approved." : "Listing rejected.");
    } catch (err) {
      const message = err.message || "Could not moderate listing";
      setActionError(message);
      toast.error(message);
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
      toast.success("Category created.");
      await load();
    } catch (err) {
      const message = err.message || "Could not create category";
      setActionError(message);
      toast.error(message);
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
                            {app.phone || "No phone"} {app.location ? `• ${app.location}` : ""}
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
                  {listings.map((listing) => {
                    const isPending = listing.status === "pending";
                    const isApproved = listing.status === "approved";
                    const isRejected = listing.status === "rejected";
                    return (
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
                                {formatPrice(listing.price)} • {listing.category?.name || "No category"} • {listing.seller?.shopName || "Unknown seller"}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${isApproved ? "bg-emerald-100 text-emerald-800" : isRejected ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                                  {listing.status}
                                </span>
                                {isRejected && listing.moderationReason && (
                                  <span className="text-xs text-stone-500">Reason: {listing.moderationReason}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 sm:w-72">
                            {!isApproved && !isRejected && (
                              <>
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
                              </>
                            )}
                            {isApproved && (
                              <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Listing is approved and visible in the marketplace.</div>
                            )}
                            {isRejected && (
                              <div className="space-y-2">
                                <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">Listing is rejected.</div>
                                <button
                                  type="button" onClick={() => moderateListing(listing._id, "approved")}
                                  className="w-full rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                                >
                                  Approve instead
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
