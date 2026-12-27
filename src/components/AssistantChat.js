"use client";

import Link from "next/link";
import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/components/ListingCard";

const STARTER_PROMPTS = [
  "Find a phone under \u09F330,000",
  "Show me good condition furniture",
  "What are the newest listings?",
  "I need a laptop for study",
];

function ProductCard({ listing }) {
  return (
    <Link href={listing.url || `/listings/${listing.id}`} className="block overflow-hidden rounded-lg border border-stone-200 bg-white hover:border-amber-200">
      <div className="flex gap-3 p-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-stone-100">
          {listing.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={listing.image} alt={listing.title} className="h-full w-full object-cover" loading="lazy" />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-stone-900">{listing.title}</p>
          <p className="mt-1 text-sm font-semibold text-amber-700">{formatPrice(listing.price)}</p>
          <p className="mt-1 text-xs capitalize text-stone-500">{listing.condition?.replace("-", " ")} · {listing.category}</p>
        </div>
      </div>
    </Link>
  );
}

export default function AssistantChat({ compact = false }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I’m the OldHaat shopping assistant. Tell me what you’re looking for, and I’ll suggest real listings from the marketplace.",
      listings: [],
      suggestions: STARTER_PROMPTS,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;

    const nextMessages = [...messages, { role: "user", content: message, listings: [], suggestions: [] }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const history = nextMessages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await apiRequest("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      });

      const data = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "I couldn't generate a response.",
          listings: data.listings || [],
          suggestions: data.suggestions || [],
        },
      ]);
    } catch (err) {
      setError(err.message || "Could not reach the assistant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "flex h-full min-h-0 flex-col" : "grid gap-6 lg:grid-cols-[1fr_280px]"}>
      <div className={`flex min-h-0 flex-col rounded-2xl border border-stone-200 bg-white shadow-sm ${compact ? "h-full" : ""}`}>
        <div className={`${compact ? "min-h-0 flex-1" : "max-h-[60vh] min-h-[320px]"} space-y-4 overflow-y-auto p-4 sm:p-5`}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-800"}`}>
                <p className="whitespace-pre-line text-sm leading-6">{msg.content}</p>
                {msg.role === "assistant" && msg.listings?.length > 0 && (
                  <div className={`mt-3 grid gap-2 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
                    {msg.listings.map((listing) => (
                      <ProductCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-600">Thinking...</div>
            </div>
          )}
        </div>

        {error && <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="border-t border-stone-200 p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for an item, category, or price range..."
              maxLength={500}
              className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
            >
              Send
            </button>
          </form>
          {compact && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(messages[messages.length - 1]?.suggestions?.length ? messages[messages.length - 1].suggestions : STARTER_PROMPTS).slice(0, 2).map((prompt) => (
                <button key={prompt} type="button" onClick={() => send(prompt)} disabled={loading} className="rounded-full border border-stone-200 px-2.5 py-1 text-xs text-stone-600 hover:bg-stone-50 disabled:opacity-60">
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <aside className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Suggested prompts</h2>
          <div className="mt-3 flex flex-col gap-2">
            {(messages[messages.length - 1]?.suggestions?.length ? messages[messages.length - 1].suggestions : STARTER_PROMPTS).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => send(prompt)}
                disabled={loading}
                className="rounded-md border border-stone-200 px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 disabled:opacity-60"
              >
                {prompt}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-stone-500">Product cards come from real approved listings in the database. The assistant should not invent product details.</p>
        </aside>
      )}
    </div>
  );
}
