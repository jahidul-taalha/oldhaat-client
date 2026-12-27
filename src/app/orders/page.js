"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

const formatMoney = (amount, currency = "bdt") => {
  const cur = String(currency || "bdt").toLowerCase();
  const n = Number(amount || 0);
  if (cur === "bdt") return `\u09F3${n.toLocaleString("en-BD")}`;
  return `${n.toFixed(2)} ${cur.toUpperCase()}`;
};

function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/orders/mine")
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(err.message || "Could not load orders"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-stone-900">My orders</h1>
      <p className="mt-1 text-sm text-stone-600">Your purchases and payment status.</p>
      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading orders..." /> : error ? <StateBox type="error" title="Could not load orders" message={error} /> : orders.length === 0 ? <StateBox type="empty" title="No orders yet" message="When you buy an item, it will appear here." action={<Link href="/" className="font-medium text-amber-700">Browse marketplace</Link>} /> : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link key={order._id} href={`/orders/${order._id}`} className="block rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-amber-200">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-stone-900">{order.listingSnapshot?.title || "Listing"}</p>
                    <p className="mt-1 text-sm text-stone-600">{formatMoney(order.amount, order.currency)} • {new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">{String(order.status).replace(/_/g, " ")}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{order.paymentStatus}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return <ProtectedRoute allowedRoles={["buyer", "admin"]}><OrdersContent /></ProtectedRoute>;
}
