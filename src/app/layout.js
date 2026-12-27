import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import FloatingAssistant from "@/components/FloatingAssistant";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "OldHaat | Community Buy & Sell Marketplace",
  description: "Buy and sell pre-owned goods in your community with confidence.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-stone-50 text-stone-900">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Suspense fallback={<div className="h-16 border-b border-stone-200 bg-white" />}>
              <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
              <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4">
                <div>
                  <Link href="/" className="inline-flex items-center gap-2" aria-label="OldHaat home"><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-sm font-bold text-white">OH</span><span className="text-lg font-semibold text-white">OldHaat</span></Link>
                  <p className="mt-4 text-sm leading-7 text-stone-400">A community marketplace for pre-owned goods. Buy smart, sell easy, and give useful things a second life.</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Marketplace</p>
                  <div className="mt-4 flex flex-col gap-2 text-sm">
                    <Link href="/#marketplace" className="hover:text-white">Browse listings</Link>
                    <Link href="/#categories" className="hover:text-white">Categories</Link>
                    <Link href="/assistant" className="hover:text-white">AI Assistant</Link>
                    <Link href="/listings/new" className="hover:text-white">Sell an item</Link>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Account</p>
                  <div className="mt-4 flex flex-col gap-2 text-sm">
                    <Link href="/login" className="hover:text-white">Login</Link>
                    <Link href="/register" className="hover:text-white">Register</Link>
                    <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
                    <Link href="/orders" className="hover:text-white">My orders</Link>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Contact</p>
                  <div className="mt-4 space-y-2 text-sm text-stone-400">
                    <p>Dhaka, Bangladesh</p>
                    <p>support@oldhaat.com</p>
                    <p>+880 1700-000000</p>
                    <p className="pt-2 text-xs text-stone-500">Payments secured by Stripe. Listings moderated for trust.</p>
                  </div>
                </div>
              </div>
              <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p>© 2026 OldHaat. All rights reserved.</p>
                  <p>Made for the community.</p>
                </div>
              </div>
            </footer>
            <Suspense fallback={null}><FloatingAssistant /></Suspense>
            <Toaster richColors position="top-right" closeButton />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}


