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
        active
          ? "bg-amber-100 text-amber-900"
          : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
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

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/login");
  };

  const close = () => setOpen(false);

  return (
    <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={close}>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-sm font-bold text-white">
            OH
          </span>
          <span className="text-lg font-semibold tracking-tight text-stone-900">
            OldHaat
          </span>
        </Link>

        <button
          type="button"
          className="inline-flex items-center rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? "Close" : "Menu"}
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/">Marketplace</NavLink>
          {!loading && isAuthenticated && <NavLink href="/dashboard">Dashboard</NavLink>}
          {!loading && isAuthenticated && user?.role === "seller" && (
            <>
              <NavLink href="/listings/new">Create listing</NavLink>
              <NavLink href="/seller/listings">My listings</NavLink>
            </>
          )}
          {!loading && isAuthenticated && user?.role !== "seller" && user?.role !== "admin" && (
            <NavLink href="/seller/apply">Become a seller</NavLink>
          )}
          {!loading && user?.role === "admin" && (
            <NavLink href="/admin/moderation">Moderation</NavLink>
          )}
          {!loading && !isAuthenticated ? (
            <>
              <NavLink href="/login">Login</NavLink>
              <Link
                href="/register"
                className="ml-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                Register
              </Link>
            </>
          ) : null}
          {!loading && isAuthenticated ? (
            <div className="ml-3 flex items-center gap-3">
              <span className="hidden text-sm text-stone-600 lg:inline">
                {user?.name} <span className="text-stone-400">({user?.role})</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Logout
              </button>
            </div>
          ) : null}
        </nav>
      </div>

      {open && (
        <div className="border-t border-stone-200 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink href="/" onClick={close}>Marketplace</NavLink>
            {!loading && isAuthenticated && (
              <NavLink href="/dashboard" onClick={close}>Dashboard</NavLink>
            )}
            {!loading && isAuthenticated && user?.role === "seller" && (
              <>
                <NavLink href="/listings/new" onClick={close}>Create listing</NavLink>
                <NavLink href="/seller/listings" onClick={close}>My listings</NavLink>
              </>
            )}
            {!loading && isAuthenticated && user?.role !== "seller" && user?.role !== "admin" && (
              <NavLink href="/seller/apply" onClick={close}>Become a seller</NavLink>
            )}
            {!loading && user?.role === "admin" && (
              <NavLink href="/admin/moderation" onClick={close}>Moderation</NavLink>
            )}
            {!loading && !isAuthenticated ? (
              <>
                <NavLink href="/login" onClick={close}>Login</NavLink>
                <NavLink href="/register" onClick={close}>Register</NavLink>
              </>
            ) : (
              <>
                <div className="px-3 py-2 text-sm text-stone-600">
                  Signed in as {user?.name} ({user?.role})
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md px-3 py-2 text-left text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
