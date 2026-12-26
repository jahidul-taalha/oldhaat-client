"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

function DashboardContent() {
  const { user } = useAuth();

  const roleCards = {
    buyer: [
      { title: "Browse listings", desc: "Discover pre-owned items from the community (coming in listings milestone)." },
      { title: "My orders", desc: "Track your purchases and order status." },
    ],
    seller: [
      { title: "My listings", desc: "Create and manage items you want to sell." },
      { title: "Sales", desc: "Review incoming orders from buyers." },
    ],
    admin: [
      { title: "Manage users", desc: "Review platform users and roles." },
      { title: "Moderate listings", desc: "Keep the marketplace safe and accurate." },
    ],
  };

  const cards = roleCards[user?.role] || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-amber-700">Dashboard</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          Hello, {user?.name}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          You are signed in as <span className="font-medium text-stone-800">{user?.email}</span> with the{" "}
          <span className="font-medium capitalize text-stone-800">{user?.role}</span> role.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.title} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="font-medium text-stone-900">{card.title}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-5">
        <h2 className="font-medium text-amber-900">Role-based access active</h2>
        <p className="mt-2 text-sm leading-6 text-amber-800">
          This page is protected. Only authenticated users can access it, and role-specific areas will be enforced as features are added.
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
