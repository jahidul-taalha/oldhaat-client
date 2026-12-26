"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ListingCard, { CONDITIONS } from "@/components/ListingCard";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const DEFAULT_FILTERS = {
  search: "",
  categoryId: "",
  condition: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function Home() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1, hasNextPage: false, hasPrevPage: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    apiRequest("/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    let cancelled = false;

    const loadListings = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (filters.categoryId) params.set("categoryId", filters.categoryId);
        if (filters.condition) params.set("condition", filters.condition);
        if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
        if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
        if (filters.sort) params.set("sort", filters.sort);
        params.set("page", String(page));
        params.set("limit", "12");

        const res = await apiRequest(`/listings?${params.toString()}`);
        if (cancelled) return;
        setListings(res.data?.items || []);
        setMeta(res.data?.meta || { total: 0, page: 1, limit: 12, totalPages: 1, hasNextPage: false, hasPrevPage: false });
      } catch (err) {
        if (cancelled) return;
        setError(err.message || "Could not load listings");
        setListings([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadListings();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters.categoryId, filters.condition, filters.minPrice, filters.maxPrice, filters.sort, page, refreshKey]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    if (key !== "search") setPage(1);
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
    setPage(1);
  };

  const hasActiveFilters =
    filters.search || filters.categoryId || filters.condition || filters.minPrice !== "" || filters.maxPrice !== "" || filters.sort !== "newest";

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
          <p className="text-sm text-stone-500">
            {meta.total} result{meta.total === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <div className="xl:col-span-2">
              <label htmlFor="search" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Search
              </label>
              <input
                id="search"
                type="search"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Search by title or description"
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
              />
            </div>

            <div>
              <label htmlFor="categoryId" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Category
              </label>
              <select
                id="categoryId"
                value={filters.categoryId}
                onChange={(e) => updateFilter("categoryId", e.target.value)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="condition" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Condition
              </label>
              <select
                id="condition"
                value={filters.condition}
                onChange={(e) => updateFilter("condition", e.target.value)}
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

            <div>
              <label htmlFor="minPrice" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Min price
              </label>
              <input
                id="minPrice"
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) => updateFilter("minPrice", e.target.value)}
                placeholder="0"
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
              />
            </div>

            <div>
              <label htmlFor="maxPrice" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Max price
              </label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) => updateFilter("maxPrice", e.target.value)}
                placeholder="Any"
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-3 border-t border-stone-100 pt-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="sort" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
                Sort by
              </label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Clear filters
              </button>
            )}
          </div>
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
                  onClick={() => setRefreshKey((k) => k + 1)}
                  className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
                >
                  Retry
                </button>
              }
            />
          ) : listings.length === 0 ? (
            <StateBox
              type="empty"
              title="No listings found"
              message="Try adjusting or clearing your filters."
              action={hasActiveFilters ? (
                <button type="button" onClick={clearFilters} className="font-medium text-amber-700 hover:text-amber-800">
                  Clear filters
                </button>
              ) : null}
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing._id} listing={listing} />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 sm:flex-row">
                <p className="text-sm text-stone-600">
                  Page {meta.page} of {meta.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={!meta.hasPrevPage || loading}
                    className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!meta.hasNextPage || loading}
                    className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
