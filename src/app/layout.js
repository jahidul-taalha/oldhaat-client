import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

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
            <footer className="border-t border-stone-200 bg-white">
              <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-stone-500 sm:px-6">
                © 2026 OldHaat. Community marketplace for pre-owned goods.
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

