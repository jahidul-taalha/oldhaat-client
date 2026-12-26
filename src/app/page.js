"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ListingCard, { CONDITIONS } from "@/components/ListingCard";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: "", categoryId: "", condition: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (filters.search.trim()) params.set("search", filters.search.trim());
      if (filters.categoryId) params.set("categoryId", filters.categoryId);
      if (filters.condition) params.set("condition", filters.condition);
      const query = params.toString();
      const res = await apiRequest(`/listings${query ? `?${query}` : ""}`);
      setListings(res.data?.items || []);
    } catch (err) {
      setError(err.message || "Could not load listings");
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(loadListings, 250);
    return () => clearTimeout(timer);
  }, [loadListings]);

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div>
      <section className="border-b border-stone-200 bg-[linear-gradient(180deg,#fff7ed_0%,#fafaf9_100%)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="mb-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
            Community marketplace
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            Give pre-owned goods a second life.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">
            OldHaat connects local buyers and approved sellers so useful items stay in use,
            not in landfill.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#marketplace"
              className="inline-flex items-center justify-center rounded-md bg-amber-600 px-6 py-3 text-sm font-medium text-white hover:bg-amber-700"
            >
              Browse listings
            </a>
            <Link
              href="/seller/apply"
              className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Become a seller
            </Link>
          </div>
        </div>
      </section>

      <section id="marketplace" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900">Marketplace</h2>
            <p className="mt-1 text-sm text-stone-600">
              Approved listings available in the community.
            </p>
          </div>
          <p className="text-sm text-stone-500">{listings.length} item(s)</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="Search listings..."
            aria-label="Search listings"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          />
          <select
            value={filters.categoryId}
            onChange={(e) => updateFilter("categoryId", e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select
            value={filters.condition}
            onChange={(e) => updateFilter("condition", e.target.value)}
            aria-label="Filter by condition"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          >
            <option value="">All conditions</option>
            {CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {condition.replace("-", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8">
          {loading ? (
            <StateBox type="loading" title="Loading listings..." />
          ) : error ? (
            <StateBox
              type="error"
              title="Could not load listings"
              message={error}
              action={
                <button
                  type="button"
                  onClick={loadListings}
                  className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
                >
                  Retry
                </button>
              }
            />
          ) : listings.length === 0 ? (
            <StateBox
              type="empty"
              title="No listings yet"
              message="There are no approved listings matching your filters right now."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
