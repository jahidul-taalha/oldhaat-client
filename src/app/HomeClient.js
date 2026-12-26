"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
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

const CATEGORY_ICONS = {
  electronics: "💻",
  furniture: "🪑",
  vehicles: "🚲",
  books: "📚",
  fashion: "🧥",
  sports: "🏸",
  home: "🏠",
  music: "🎸",
  default: "🛍️",
};

function categoryIcon(name = "") {
  const key = name.toLowerCase();
  for (const [k, v] of Object.entries(CATEGORY_ICONS)) {
    if (key.includes(k)) return v;
  }
  return CATEGORY_ICONS.default;
}

export default function HomeClient() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [allListings, setAllListings] = useState([]);
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, search: urlSearch });
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1, hasNextPage: false, hasPrevPage: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: urlSearch }));
      setDebouncedSearch(urlSearch);
      setPage(1);
    }, 0);
    return () => clearTimeout(t);
  }, [urlSearch]);

  useEffect(() => {
    apiRequest("/categories").then((res) => setCategories(res.data || [])).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    apiRequest("/listings?limit=8&sort=newest")
      .then((res) => setAllListings(res.data?.items || []))
      .catch(() => setAllListings([]));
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
    return () => { cancelled = true; };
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

  const hasActiveFilters = filters.search || filters.categoryId || filters.condition || filters.minPrice !== "" || filters.maxPrice !== "" || filters.sort !== "newest";
  const featured = allListings.slice(0, 4);
  const recent = allListings.slice(0, 8);

  return (
    <div>
      <section className="overflow-hidden border-b border-stone-200 bg-[radial-gradient(circle_at_top_left,_#fff7ed,_#fafaf9_45%,_#f5f5f4_100%)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
              Bangladesh’s community marketplace for pre-owned goods
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Buy smart. Sell easy.
              <span className="block text-amber-700">Give good things another life.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">
              OldHaat helps people across Bangladesh buy and sell quality second-hand items — from phones and laptops to furniture and books — with trusted listings and simple checkout.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#marketplace" className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-700">Browse listings</a>
              <Link href="/listings/new" className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 hover:bg-stone-50">Sell an item</Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              {[["10k+", "Value saved"], ["Local", "Community deals"], ["Secure", "Stripe checkout"]].map(([v,l]) => (
                <div key={l} className="rounded-xl border border-stone-200 bg-white/80 p-3">
                  <p className="text-lg font-semibold text-stone-900">{v}</p>
                  <p className="text-xs text-stone-500">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-stone-900">Featured finds</p>
                <span className="text-xs text-stone-500">Real listings</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {(featured.length ? featured : [{_id:"p1",title:"MacBook Air M1",price:65000,condition:"good"},{_id:"p2",title:"Mountain Bike",price:12000,condition:"good"},{_id:"p3",title:"Sony Headphones",price:8500,condition:"like-new"},{_id:"p4",title:"Study Desk",price:4500,condition:"good"}]).slice(0,4).map((item) => (
                  <div key={item._id} className="rounded-2xl bg-stone-50 p-3">
                    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-200">
                      {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" />
                      ) : <div className="flex h-full items-center justify-center text-xs text-stone-400">OldHaat</div>}
                    </div>
                    <p className="mt-3 line-clamp-1 text-sm font-medium text-stone-900">{item.title}</p>
                    <p className="text-sm text-amber-700">৳{Number(item.price).toLocaleString("en-BD")}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-amber-700">Browse by category</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Popular categories</h2>
          </div>
          <a href="#marketplace" className="text-sm font-medium text-stone-700 hover:text-amber-700">See all listings →</a>
        </div>
        <div className="mt-8 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {(categories.length ? categories : [{_id:"c1",name:"Electronics"},{_id:"c2",name:"Furniture"},{_id:"c3",name:"Books"},{_id:"c4",name:"Vehicles"},{_id:"c5",name:"Fashion"},{_id:"c6",name:"Home"}]).slice(0,6).map((cat) => (
            <button key={cat._id} type="button" onClick={() => { updateFilter("categoryId", cat._id); document.getElementById("marketplace")?.scrollIntoView({behavior:"smooth"}); }} className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl">{categoryIcon(cat.name)}</div>
              <p className="mt-4 font-medium text-stone-900">{cat.name}</p>
              <p className="mt-1 text-xs text-stone-500">Browse items</p>
            </button>
          ))}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-amber-700">Handpicked for you</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Featured products</h2>
            </div>
            <a href="#marketplace" className="text-sm font-medium text-stone-700 hover:text-amber-700">Browse marketplace →</a>
          </div>
          <div className="mt-8">
            {featured.length === 0 ? (
              <StateBox type="empty" title="No featured listings yet" message="Approved listings will appear here once sellers post items." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {featured.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="marketplace" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-amber-700">Marketplace</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Explore all listings</h2>
            <p className="mt-2 text-sm text-stone-600">Search and filter real approved listings from the community.</p>
          </div>
          <p className="text-sm text-stone-500">{meta.total} result{meta.total === 1 ? "" : "s"}</p>
        </div>

        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <div className="xl:col-span-2">
              <label htmlFor="search" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Search</label>
              <input id="search" type="search" value={filters.search} onChange={(e) => updateFilter("search", e.target.value)} placeholder="Search by title or description" className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2" />
            </div>
            <div>
              <label htmlFor="categoryId" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Category</label>
              <select id="categoryId" value={filters.categoryId} onChange={(e) => updateFilter("categoryId", e.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="condition" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Condition</label>
              <select id="condition" value={filters.condition} onChange={(e) => updateFilter("condition", e.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2">
                <option value="">All conditions</option>
                {CONDITIONS.map((condition) => <option key={condition} value={condition}>{condition.replace("-", " ")}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="minPrice" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Min price (BDT)</label>
              <input id="minPrice" type="number" min="0" value={filters.minPrice} onChange={(e) => updateFilter("minPrice", e.target.value)} placeholder="0" className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2" />
            </div>
            <div>
              <label htmlFor="maxPrice" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Max price (BDT)</label>
              <input id="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={(e) => updateFilter("maxPrice", e.target.value)} placeholder="Any" className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2" />
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-3 border-t border-stone-100 pt-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="sort" className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">Sort by</label>
              <select id="sort" value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2">
                {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
            {hasActiveFilters && <button type="button" onClick={clearFilters} className="rounded-md border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Clear filters</button>}
          </div>
        </div>

        <div className="mt-8">
          {loading ? <StateBox type="loading" title="Loading listings..." /> : error ? <StateBox type="error" title="Could not load listings" message={error} action={<button type="button" onClick={() => setRefreshKey((k) => k + 1)} className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">Retry</button>} /> : listings.length === 0 ? <StateBox type="empty" title="No listings found" message="Try adjusting or clearing your filters." action={hasActiveFilters ? <button type="button" onClick={clearFilters} className="font-medium text-amber-700 hover:text-amber-800">Clear filters</button> : null} /> : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
              </div>
              <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 sm:flex-row">
                <p className="text-sm text-stone-600">Page {meta.page} of {meta.totalPages}</p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage || loading} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
                  <button type="button" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage || loading} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50">Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-stone-100/70">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-amber-700">Recently added</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Fresh from the community</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(recent.length ? recent : []).slice(0,4).map((listing) => <ListingCard key={`recent-${listing._id}`} listing={listing} />)}
            {recent.length === 0 && <div className="sm:col-span-2 lg:col-span-4"><StateBox type="empty" title="No recent listings yet" message="New approved listings will show up here." /></div>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-medium text-amber-700">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Simple, safe, and local</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["1. List or discover","Sellers post pre-owned items with real photos and details. Buyers browse by category, price, and condition."],["2. Connect with confidence","Approved listings, clear seller info, and transparent pricing help you make better decisions."],["3. Pay securely","Checkout with Stripe and track orders from your dashboard. Payment is confirmed by verified webhooks."]].map(([title,desc]) => (
            <div key={title} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-medium text-amber-700">Why choose OldHaat</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">A marketplace built for trust</h2>
            <div className="mt-6 space-y-4">
              {[["Verified listings","Admin moderation and seller approval help keep the marketplace clean."],["Real value","Find quality pre-owned products at realistic prices in BDT."],["Built for community","OldHaat makes reuse easy — good for your wallet and the planet."]].map(([t,d]) => (
                <div key={t} className="flex gap-3">
                  <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">✓</span>
                  <div><p className="font-medium text-stone-900">{t}</p><p className="text-sm leading-6 text-stone-600">{d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-stone-900 p-8 text-white shadow-sm">
            <p className="text-sm font-medium text-amber-300">AI Shopping Assistant</p>
            <h3 className="mt-3 text-2xl font-semibold">Not sure what to buy?</h3>
            <p className="mt-3 text-sm leading-7 text-stone-300">Ask OldHaat AI to find products by budget, category, or condition. It recommends real approved listings from the marketplace — no fake products.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Phone under ৳30,000","Good condition desk","Laptop for study"].map((p) => (
                <span key={p} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-stone-200">{p}</span>
              ))}
            </div>
            <Link href="/assistant" className="mt-7 inline-flex rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-400">Try AI Assistant</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl bg-amber-600 px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-amber-100">For sellers</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Turn unused items into cash</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-amber-50">Create a seller profile, list your pre-owned products, and reach buyers looking for great deals.</p>
            </div>
            <div className="flex gap-3">
              <Link href="/seller/apply" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-50">Become a seller</Link>
              <Link href="/listings/new" className="rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700">Post a listing</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
