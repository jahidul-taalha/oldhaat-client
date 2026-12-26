"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

const NavLink = ({ href, children, onClick }) => {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname?.startsWith(href + "/"));
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-amber-100 text-amber-900" : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
      }`}
    >
      {children}
    </Link>
  );
};

export default function Navbar() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/login");
  };

  const close = () => setOpen(false);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/?search=${encodeURIComponent(q)}#marketplace` : "/#marketplace");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" onClick={close}>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-sm font-bold text-white shadow-sm">
            OH
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-semibold tracking-tight text-stone-900">OldHaat</span>
            <span className="hidden text-[11px] text-stone-500 sm:block">Pre-owned, re-loved</span>
          </div>
        </Link>

        <form onSubmit={submitSearch} className="hidden flex-1 items-center md:flex">
          <label htmlFor="nav-search" className="sr-only">Search listings</label>
          <input
            id="nav-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for phones, furniture, books..."
            className="w-full rounded-l-lg border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm outline-none ring-amber-500 focus:ring-2"
          />
          <button type="submit" className="rounded-r-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800">
            Search
          </button>
        </form>

        <div className="ml-auto hidden items-center gap-1 lg:flex">
          <NavLink href="/#categories" onClick={close}>Categories</NavLink>
          <NavLink href="/assistant" onClick={close}>AI Assistant</NavLink>
          {!loading && isAuthenticated && <NavLink href="/dashboard" onClick={close}>Dashboard</NavLink>}
          {!loading && isAuthenticated && user?.role === "buyer" && <NavLink href="/orders" onClick={close}>My orders</NavLink>}
          {!loading && isAuthenticated && user?.role === "seller" && <NavLink href="/seller/listings" onClick={close}>My listings</NavLink>}
          {!loading && user?.role === "admin" && <NavLink href="/admin/moderation" onClick={close}>Admin</NavLink>}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {!loading && !isAuthenticated ? (
            <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">Login</Link>
          ) : !loading && isAuthenticated ? (
            <button type="button" onClick={handleLogout} className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">Logout</button>
          ) : null}
          <Link href={isAuthenticated ? "/listings/new" : "/login"} className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-700">
            Sell an item
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex items-center rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <div className="border-t border-stone-200 px-4 py-4 md:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="w-full rounded-l-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-r-lg bg-stone-900 px-4 py-2 text-sm text-white">Go</button>
          </form>
          <div className="flex flex-col gap-1">
            <NavLink href="/" onClick={close}>Marketplace</NavLink>
            <NavLink href="/#categories" onClick={close}>Categories</NavLink>
            <NavLink href="/assistant" onClick={close}>AI Assistant</NavLink>
            {!loading && isAuthenticated && <NavLink href="/dashboard" onClick={close}>Dashboard</NavLink>}
            {!loading && isAuthenticated && user?.role === "buyer" && <NavLink href="/orders" onClick={close}>My orders</NavLink>}
            {!loading && isAuthenticated && user?.role === "seller" && <NavLink href="/seller/listings" onClick={close}>My listings</NavLink>}
            {!loading && user?.role === "admin" && <NavLink href="/admin/moderation" onClick={close}>Admin</NavLink>}
            <Link href="/listings/new" onClick={close} className="mt-2 rounded-md bg-amber-600 px-3 py-2 text-center text-sm font-medium text-white">Sell an item</Link>
            {!loading && !isAuthenticated ? (
              <>
                <NavLink href="/login" onClick={close}>Login</NavLink>
                <NavLink href="/register" onClick={close}>Register</NavLink>
              </>
            ) : !loading && isAuthenticated ? (
              <button type="button" onClick={handleLogout} className="rounded-md px-3 py-2 text-left text-sm font-medium text-stone-700 hover:bg-stone-100">Logout</button>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}
