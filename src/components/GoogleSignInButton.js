"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

let gisPromise;
function loadGis() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gisPromise) {
    gisPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-gis="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Failed to load Google sign-in")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset.gis = "true";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Google sign-in"));
      document.head.appendChild(script);
    });
  }
  return gisPromise;
}

export default function GoogleSignInButton({ onSuccess, onError, text = "continue_with" }) {
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [configError, setConfigError] = useState("");
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    loadGis()
      .then(() => {
        if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              onError?.("Google sign-in did not return a credential.");
              return;
            }
            setLoading(true);
            try {
              await loginWithGoogle(response.credential);
              onSuccess?.();
            } catch (err) {
              onError?.(err.message || "Google sign-in failed");
            } finally {
              setLoading(false);
            }
          },
        });
        containerRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "rectangular",
          logo_alignment: "left",
          width: Math.min(360, containerRef.current.offsetWidth || 360),
        });
        setReady(true);
      })
      .catch((err) => {
        if (!cancelled) setConfigError(err.message || "Could not load Google sign-in");
      });
    return () => { cancelled = true; };
  }, [clientId, loginWithGoogle, onError, onSuccess, text]);

  if (!clientId) {
    return (
      <div>
        <button
          type="button"
          onClick={() => onError?.("Google sign-in is not configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID (client) and GOOGLE_CLIENT_ID (server), then add your origin in Google Cloud Console.")}
          className="flex w-full items-center justify-center gap-3 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          <GoogleIcon />
          Continue with Google
        </button>
        <p className="mt-2 text-xs text-stone-500">Google sign-in needs configuration (see setup note).</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <div ref={containerRef} className={`min-h-[44px] w-full ${loading ? "opacity-60 pointer-events-none" : ""}`} aria-label="Continue with Google" />
        {!ready && !configError && (
          <div className="flex w-full items-center justify-center gap-3 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700">
            <GoogleIcon />
            Loading Google sign-in...
          </div>
        )}
      </div>
      {loading && <p className="mt-2 text-xs text-stone-500">Signing you in with Google...</p>}
      {configError && <p className="mt-2 text-xs text-red-600">{configError}</p>}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}
