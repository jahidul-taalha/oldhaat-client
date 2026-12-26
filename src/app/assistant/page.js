"use client";

import AssistantChat from "@/components/AssistantChat";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-sm font-medium text-amber-700">OldHaat Assistant</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">AI shopping assistant</h1>
        <p className="mt-2 text-sm text-stone-600">Ask for products, categories, or price ranges. Recommendations are based on real approved listings.</p>
      </div>
      <AssistantChat />
    </div>
  );
}
