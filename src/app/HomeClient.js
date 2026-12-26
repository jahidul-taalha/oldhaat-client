"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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

function pickFeatured(items) {
  const withImages = items.filter((i) => i?.images?.[0]);
  const pool = withImages.length >= 4 ? withImages : items;
  const picked = [];
  const seenCategories = new Set();
  for (const item of pool) {
    const cat = item.category?._id || item.category?.name || "";
    if (picked.length < 4 && !seenCategories.has(cat)) {
      picked.push(item);
      seenCategories.add(cat);
    }
  }
  for (const item of pool) {
    if (picked.length >= 4) break;
    if (!picked.find((p) => p._id === item._id)) picked.push(item);
  }
  return picked.slice(0, 4);
}

function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-stone-200" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-stone-100" />
        <div className="h-10 w-full animate-pulse rounded bg-stone-100" />
      </div>
    </div>
  );
}

export default function HomeClient() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [allListings, setAllListings] = useState([]);
  const [homeLoading, setHomeLoading] = useState(true);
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
    let cancelled = false;
    (async () => {
      try {
        const [catRes, listRes] = await Promise.all([
          apiRequest("/categories"),
          apiRequest("/listings?limit=12&sort=newest"),
        ]);
        if (cancelled) return;
        setCategories(catRes.data || []);
        setAllListings(listRes.data?.items || []);
      } catch {
        if (cancelled) return;
        setCategories([]);
        setAllListings([]);
      } finally {
        if (!cancelled) setHomeLoading(false);
      }
    })();
    return () => { cancelled = true; };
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

  const featured = useMemo(() => pickFeatured(allListings), [allListings]);
  const recent = useMemo(() => {
    const featuredIds = new Set(featured.map((i) => i._id));
    const out = [];
    for (const item of allListings) {
      if (!featuredIds.has(item._id)) out.push(item);
      if (out.length >= 4) break;
    }
    if (out.length < 4) {
      for (const item of allListings) {
        if (out.find((x) => x._id === item._id)) continue;
        out.push(item);
        if (out.length >= 4) break;
      }
    }
    return out.slice(0, 4);
  }, [allListings, featured]);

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

  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone-200 bg-[#FBF7F2]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl" />
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-orange-100/70 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-stone-200/60 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:items-end lg:gap-14 lg:py-20">
          <div className="max-w-2xl">
            <p className="hero-fade-up inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-white/70 px-4 py-1.5 text-sm font-medium text-amber-800 shadow-sm backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Bangladesh&apos;s community marketplace for pre-owned goods
            </p>

            <h1 className="hero-fade-up-delay mt-6 text-5xl font-semibold leading-[0.95] tracking-tight text-stone-950 sm:text-6xl lg:text-7xl">
              Give great things
              <span className="mt-2 block font-serif italic text-amber-700">a second life.</span>
            </h1>

            <p className="hero-fade-up-delay mt-6 max-w-xl text-base leading-8 text-stone-600 sm:text-lg">
              OldHaat brings buyers and sellers together to trade quality pre-owned phones, furniture, books, and everyday essentials — simply, safely, and locally.
            </p>

            <div className="hero-fade-up-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="#marketplace" className="inline-flex items-center justify-center rounded-full bg-amber-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-600/20 transition hover:-translate-y-0.5 hover:bg-amber-700">
                Explore Listings
                <svg viewBox="0 0 24 24" className="ml-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5"/></svg>
              </a>
              <Link href="/listings/new" className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white/80 px-7 py-3.5 text-sm font-semibold text-stone-800 transition hover:-translate-y-0.5 hover:border-stone-400 hover:bg-white">
                Start Selling
              </Link>
            </div>

            <div className="mt-10 grid gap-5 border-t border-stone-200/80 pt-6 sm:grid-cols-3">
              {[
                { title: "Verified community", desc: "Moderated listings and approved sellers." },
                { title: "Secure checkout", desc: "Stripe payments with trusted order flow." },
                { title: "Local value", desc: "Pre-owned finds that make sense in BDT." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4 10-9"/></svg>
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-stone-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-fade-in relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-[2rem] border border-amber-200/70 bg-amber-100/30 sm:block" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-stone-200 shadow-2xl shadow-stone-900/10">
              <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
                <Image
                  src="https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1400&q=80"
                  alt="A customer completing a purchase, representing a trusted second-hand marketplace exchange"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 46vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/55 via-stone-950/0 to-stone-950/5" />
                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur">
                  Buy &amp; sell with confidence
                </div>
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
                  <div className="max-w-xs rounded-2xl border border-white/30 bg-white/92 p-4 shadow-lg backdrop-blur">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">The OldHaat way</p>
                    <p className="mt-2 text-sm leading-6 text-stone-700">Real people. Real listings. A smarter way to pass things on.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-2 bottom-10 hidden rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:-left-6 sm:block">
              <p className="text-xs font-medium text-stone-500">Built for everyday deals</p>
              <p className="mt-1 text-lg font-semibold text-stone-900">Phones • Furniture • Books</p>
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
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories.length ? categories : []).slice(0,6).map((cat) => (
            <button key={cat._id} type="button" onClick={() => { updateFilter("categoryId", cat._id); document.getElementById("marketplace")?.scrollIntoView({behavior:"smooth"}); }} className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl">{categoryIcon(cat.name)}</div>
              <p className="mt-4 font-medium text-stone-900">{cat.name}</p>
              <p className="mt-1 text-xs text-stone-500">Browse items</p>
            </button>
          ))}
          {!homeLoading && categories.length === 0 && <p className="col-span-full text-sm text-stone-500">Categories will appear here.</p>}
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
            {homeLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map((i) => <ListingSkeleton key={i} />)}</div>
            ) : featured.length === 0 ? (
              <StateBox type="empty" title="No featured listings yet" message="Approved listings will appear here once sellers post items." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {featured.map((listing, idx) => <ListingCard key={listing._id} listing={listing} priority={idx < 2} />)}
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
          {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><ListingSkeleton key={i} />)}</div> : error ? <StateBox type="error" title="Could not load listings" message={error} action={<button type="button" onClick={() => setRefreshKey((k) => k + 1)} className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">Retry</button>} /> : listings.length === 0 ? <StateBox type="empty" title="No listings found" message="Try adjusting or clearing your filters." action={hasActiveFilters ? <button type="button" onClick={clearFilters} className="font-medium text-amber-700 hover:text-amber-800">Clear filters</button> : null} /> : (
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
            <p className="mt-2 text-sm text-stone-600">New approved listings, different from our featured picks.</p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {homeLoading && [0,1,2,3].map((i) => <ListingSkeleton key={i} />)}
            {!homeLoading && recent.map((listing) => <ListingCard key={`recent-${listing._id}`} listing={listing} />)}
            {!homeLoading && recent.length === 0 && <div className="sm:col-span-2 lg:col-span-4"><StateBox type="empty" title="No recent listings yet" message="New approved listings will show up here." /></div>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-amber-700">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Simple, safe, and local</h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">Three easy steps to buy or sell pre-owned goods with confidence on OldHaat.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "List or Discover",
              desc: "Sellers post pre-owned items with real photos and details. Buyers browse by category, price, and condition to find the right match.",
              icon: (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16.5 16.5 3.5 3.5M11 8v6M8 11h6"/></svg>
              ),
              bg: "bg-amber-50",
              border: "hover:border-amber-200",
              accent: "text-amber-700",
              num: "bg-amber-600",
            },
            {
              step: "02",
              title: "Connect with Confidence",
              desc: "Approved listings, clear seller info, and transparent pricing help you make better decisions before you commit.",
              icon: (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12.5 11 14.5 15.5 9.5"/><path d="M12 3.5 19 6.5V12c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V6.5l7-3Z"/></svg>
              ),
              bg: "bg-emerald-50",
              border: "hover:border-emerald-200",
              accent: "text-emerald-700",
              num: "bg-emerald-600",
            },
            {
              step: "03",
              title: "Pay Securely",
              desc: "Checkout with Stripe and track orders from your dashboard. Payment is confirmed only by verified webhooks.",
              icon: (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="6.5" width="17" height="11" rx="2.5"/><path d="M3.5 10h17M7.5 14h3"/></svg>
              ),
              bg: "bg-sky-50",
              border: "hover:border-sky-200",
              accent: "text-sky-700",
              num: "bg-sky-600",
            },
          ].map((s) => (
            <div key={s.step} className={`group relative rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${s.border}`}>
              <div className="flex items-start justify-between gap-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${s.bg} ${s.accent}`}>
                  {s.icon}
                </div>
                <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-bold text-white ${s.num}`}>{s.step}</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-stone-900">{s.title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">{s.desc}</p>
              <div className={`mt-5 h-1 w-12 rounded-full ${s.bg} transition-all duration-200 group-hover:w-20`} />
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
        <div className="relative overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-600 via-amber-600 to-orange-500 px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 right-20 h-48 w-48 rounded-full bg-orange-300/20" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-50">For sellers</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Turn unused items into cash</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-amber-50/95 sm:text-base">
                Create a seller profile, post real photos, and reach buyers across Bangladesh who are looking for great pre-owned deals.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-amber-50">
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-white" />Free to list</span>
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-white" />Local buyers</span>
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-white" />Secure payments</span>
              </div>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col lg:items-stretch">
              <Link href="/seller/apply" className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-amber-800 shadow-sm transition hover:bg-amber-50">Become a Seller</Link>
              <Link href="/listings/new" className="inline-flex items-center justify-center rounded-xl border border-white/40 bg-transparent px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Post a Listing</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
