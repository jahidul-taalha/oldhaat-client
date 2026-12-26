"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import AssistantChat from "@/components/AssistantChat";

export default function FloatingAssistant() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState(null);
  const [showTip, setShowTip] = useState(false);
  const open = openPath === pathname;

  // Don't show floating launcher on the full assistant page (it already has the chat)
  if (pathname === "/assistant") return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 flex h-[min(70vh,620px)] w-[min(calc(100vw-2rem),380px)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl sm:w-[400px]">
          <div className="flex items-center justify-between border-b border-stone-200 bg-stone-900 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">OldHaat AI</p>
              <p className="text-[11px] text-stone-300">Ask for real listings</p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/assistant" className="rounded-md px-2 py-1 text-xs text-stone-300 hover:bg-white/10 hover:text-white">
                Open full page
              </Link>
              <button
                type="button"
                onClick={() => setOpenPath(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-300 hover:bg-white/10 hover:text-white"
                aria-label="Close assistant"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1 p-3">
            <AssistantChat compact />
          </div>
        </div>
      )}

      <div className="relative flex justify-end">
        {showTip && !open && (
          <div className="absolute bottom-full right-0 mb-3 whitespace-nowrap rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white shadow-lg">
            Ask OldHaat AI
            <span className="absolute -bottom-1 right-5 h-2 w-2 rotate-45 bg-stone-900" />
          </div>
        )}
        <button
          type="button"
          onClick={() => { setOpenPath((p) => (p === pathname ? null : pathname)); setShowTip(false); }}
          onMouseEnter={() => setShowTip(true)}
          onMouseLeave={() => setShowTip(false)}
          onFocus={() => setShowTip(true)}
          onBlur={() => setShowTip(false)}
          className="group inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg shadow-amber-900/20 ring-1 ring-amber-500/30 transition duration-200 hover:-translate-y-1 hover:bg-amber-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          aria-label={open ? "Close AI assistant" : "Ask OldHaat AI"}
          aria-expanded={open}
        >
          {open ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9l6 6 6-6"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M8 10h8M8 14h5" strokeLinecap="round"/>
              <path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.1.9 4 2.5 5.4V20l3.6-1.8c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.4 8.5-7.6S16.7 3.5 12 3.5Z" />
              <path d="M16.5 4.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5.5-1.2Z" fill="currentColor" stroke="none"/>
            </svg>
          )}
          {!open && <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-60" /><span className="relative inline-flex h-4 w-4 rounded-full bg-amber-300" /></span>}
        </button>
      </div>
    </div>
  );
}
