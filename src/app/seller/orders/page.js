"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

function SellerOrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/orders/seller")
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(err.message || "Could not load orders"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Seller orders</h1>
      <p className="mt-1 text-sm text-stone-600">Orders for your listings and their payment status.</p>
      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading orders..." /> : error ? <StateBox type="error" title="Could not load orders" message={error} /> : orders.length === 0 ? <StateBox type="empty" title="No orders yet" message="Orders for your listings will appear here." /> : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-stone-900">{order.listingSnapshot?.title || "Listing"}</p>
                    <p className="mt-1 text-sm text-stone-600">${Number(order.amount).toFixed(2)} · Buyer: {String(order.buyerId)}</p>
                    <p className="mt-1 text-xs text-stone-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">{order.status.replace("_", " ")}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{order.paymentStatus}</span>
                    <Link href={`/orders/${order._id}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SellerOrdersPage() {
  return <ProtectedRoute allowedRoles={["seller", "admin"]}><SellerOrdersContent /></ProtectedRoute>;
}
