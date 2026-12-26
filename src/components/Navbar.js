"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

export default function Navbar() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const menuOpen = menuOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;
  const menuRef = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpenPath(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpenPath(null);
    setMobileOpenPath(null);
    router.push("/login");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/?search=${encodeURIComponent(q)}#marketplace` : "/#marketplace");
    setMobileOpenPath(null);
  };

  const menuLinks = [];
  if (!loading && isAuthenticated) {
    menuLinks.push({ href: "/dashboard", label: "Dashboard" });
    menuLinks.push({ href: "/#categories", label: "Categories" });
    if (user?.role === "buyer") menuLinks.push({ href: "/orders", label: "My Orders" });
    if (user?.role === "seller") menuLinks.push({ href: "/seller/listings", label: "My Listings" });
    if (user?.role === "admin") menuLinks.push({ href: "/admin/moderation", label: "Admin" });
  } else {
    menuLinks.push({ href: "/#categories", label: "Categories" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500" aria-label="OldHaat home">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-sm font-bold text-white shadow-sm">
            OH
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-semibold tracking-tight text-stone-900">OldHaat</span>
            <span className="hidden text-[11px] text-stone-500 sm:block">Pre-owned, re-loved</span>
          </div>
        </Link>

        <form onSubmit={submitSearch} className="mx-2 hidden flex-1 md:flex">
          <label htmlFor="nav-search" className="sr-only">Search listings</label>
          <div className="flex w-full items-center rounded-xl border border-stone-200 bg-stone-50 shadow-sm transition focus-within:border-amber-300 focus-within:ring-2 focus-within:ring-amber-100">
            <span className="pl-3 text-stone-400" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16.5 16.5 3.5 3.5"/></svg>
            </span>
            <input
              id="nav-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for phones, furniture, books..."
              className="w-full bg-transparent px-3 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400"
            />
            <button type="submit" className="m-1 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
              Search
            </button>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/assistant" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 lg:inline-flex">
            AI Assistant
          </Link>

          {!loading && isAuthenticated ? (
            <Link href="/dashboard" className="hidden items-center gap-2 rounded-xl border border-stone-200 bg-white px-2 py-1.5 pr-3 hover:bg-stone-50 sm:flex" aria-label="Open dashboard">
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt={user.name || "User"} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                  {getInitials(user?.name)}
                </span>
              )}
              <span className="max-w-[120px] truncate text-sm font-medium text-stone-800">{user?.name || "Account"}</span>
            </Link>
          ) : !loading ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">Login</Link>
              <Link href="/register" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">Register</Link>
            </div>
          ) : null}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpenPath((v) => (v === pathname ? null : pathname))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 shadow-sm hover:bg-stone-50 hover:text-stone-900"
              aria-label="Open dashboard menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 shadow-lg" role="menu">
                {!loading && isAuthenticated && (
                  <div className="mb-2 flex items-center gap-3 rounded-xl bg-stone-50 px-3 py-3">
                    {user?.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatarUrl} alt={user.name || "User"} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800">
                        {getInitials(user?.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">{user?.name || "Account"}</p>
                      <p className="truncate text-xs capitalize text-stone-500">{user?.role || "user"}</p>
                    </div>
                  </div>
                )}

                <Link href="/assistant" className="block rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-50 lg:hidden" onClick={() => setMenuOpenPath(null)}>AI Assistant</Link>
                {menuLinks.map((item) => (
                  <Link key={item.href + item.label} href={item.href} className="block rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-50" onClick={() => setMenuOpenPath(null)} role="menuitem">
                    {item.label}
                  </Link>
                ))}

                <div className="my-2 border-t border-stone-100" />
                {!loading && isAuthenticated ? (
                  <button type="button" onClick={handleLogout} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50" role="menuitem">
                    Logout
                  </button>
                ) : !loading ? (
                  <div className="grid grid-cols-2 gap-2 p-1">
                    <Link href="/login" className="rounded-lg border border-stone-200 px-3 py-2 text-center text-sm font-medium text-stone-700 hover:bg-stone-50" onClick={() => setMenuOpenPath(null)}>Login</Link>
                    <Link href="/register" className="rounded-lg bg-amber-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-amber-700" onClick={() => setMenuOpenPath(null)}>Register</Link>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <button
            type="button"
            className="inline-flex items-center rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-700 md:hidden"
            onClick={() => setMobileOpenPath((v) => (v === pathname ? null : pathname))}
            aria-label="Toggle search"
            aria-expanded={mobileOpen}
          >
            Search
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 px-4 py-3 md:hidden">
          <form onSubmit={submitSearch} className="flex items-center rounded-xl border border-stone-200 bg-stone-50 shadow-sm">
            <span className="pl-3 text-stone-400" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16.5 16.5 3.5 3.5"/></svg>
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
            />
            <button type="submit" className="m-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white">Go</button>
          </form>
          {!loading && !isAuthenticated && (
            <div className="mt-3 flex gap-2 sm:hidden">
              <Link href="/login" onClick={() => setMobileOpenPath(null)} className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-center text-sm font-medium text-stone-700">Login</Link>
              <Link href="/register" onClick={() => setMobileOpenPath(null)} className="flex-1 rounded-lg bg-amber-600 px-3 py-2 text-center text-sm font-medium text-white">Register</Link>
            </div>
          )}
          {!loading && isAuthenticated && (
            <Link href="/dashboard" onClick={() => setMobileOpenPath(null)} className="mt-3 flex items-center gap-3 rounded-xl bg-stone-50 px-3 py-2 sm:hidden">
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt={user.name || "User"} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">{getInitials(user?.name)}</span>
              )}
              <span className="min-w-0 truncate text-sm font-medium text-stone-800">{user?.name || "Account"}</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
