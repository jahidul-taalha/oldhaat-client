"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

const formatMoney = (amount, currency = "bdt") => {
  const cur = String(currency || "bdt").toLowerCase();
  const n = Number(amount || 0);
  if (cur === "bdt") return `\u09F3${n.toLocaleString("en-BD")}`;
  return `${n.toFixed(2)} ${cur.toUpperCase()}`;
};

const FILTERS = [
  { value: "all", label: "All orders" },
  { value: "pending_payment", label: "Pending payment" },
  { value: "paid", label: "Paid" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Payment failed/expired" },
];

function matchesFilter(order, filter) {
  if (filter === "all") return true;
  if (filter === "failed") return ["payment_failed", "cancelled"].includes(order.status) || ["failed", "expired"].includes(order.paymentStatus);
  if (filter === "pending_payment") return order.status === "pending_payment";
  return order.status === filter || (filter === "paid" && order.paymentStatus === "paid" && order.status === "paid");
}

function AdminOrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/orders/admin");
      setOrders(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/orders/admin");
        if (!cancelled) setOrders(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => orders.filter((o) => matchesFilter(o, filter)), [orders, filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Order management</h1>
          <p className="mt-1 text-sm text-stone-600">Monitor all marketplace orders. Payment status is updated only by verified Stripe webhooks.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/moderation" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Moderation</Link>
          <button type="button" onClick={load} className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Refresh</button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.value} type="button" onClick={() => setFilter(f.value)} className={`rounded-full px-3 py-1.5 text-sm font-medium ${filter === f.value ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          {loading ? <StateBox type="loading" title="Loading orders..." /> : filtered.length === 0 ? <StateBox type="empty" title="No orders found" message="No orders match this filter." /> : (
            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-3 py-3">Order / Item</th>
                    <th className="px-3 py-3">Buyer</th>
                    <th className="px-3 py-3">Seller</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Payment</th>
                    <th className="px-3 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order._id} className={`cursor-pointer border-t border-stone-100 hover:bg-amber-50/40 ${selected?._id === order._id ? "bg-amber-50" : ""}`} onClick={() => setSelected(order)}>
                      <td className="px-3 py-3">
                        <p className="font-medium text-stone-900">{order.listingSnapshot?.title || "Listing"}</p>
                        <p className="mt-0.5 text-xs text-stone-500">Qty: {order.quantity || order.listingSnapshot?.quantity || 1}</p>
                      </td>
                      <td className="px-3 py-3 text-stone-700">
                        <p>{order.buyer?.name || "-"}</p>
                        <p className="text-xs text-stone-500">{order.buyer?.email || ""}</p>
                      </td>
                      <td className="px-3 py-3 text-stone-700">
                        <p>{order.seller?.name || "-"}</p>
                        <p className="text-xs text-stone-500">{order.seller?.email || ""}</p>
                      </td>
                      <td className="px-3 py-3 text-stone-700">{formatMoney(order.amount, order.currency)}</td>
                      <td className="px-3 py-3"><span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium capitalize text-stone-700">{String(order.status).replace(/_/g, " ")}</span></td>
                      <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{order.paymentStatus}</span></td>
                      <td className="px-3 py-3 text-stone-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="font-medium text-stone-900">Order details</h2>
          {!selected ? (
            <p className="mt-3 text-sm text-stone-500">Select an order to view details.</p>
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Item</dt><dd className="mt-1 text-stone-900">{selected.listingSnapshot?.title || "-"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Buyer</dt><dd className="mt-1 text-stone-900">{selected.buyer?.name || "-"}{selected.buyer?.email ? <span className="text-stone-500"> ({selected.buyer.email})</span> : null}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Seller</dt><dd className="mt-1 text-stone-900">{selected.seller?.name || "-"}{selected.seller?.email ? <span className="text-stone-500"> ({selected.seller.email})</span> : null}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Amount</dt><dd className="mt-1 text-stone-900">{formatMoney(selected.amount, selected.currency)}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Quantity</dt><dd className="mt-1 text-stone-900">{selected.quantity || selected.listingSnapshot?.quantity || 1}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Order status</dt><dd className="mt-1 capitalize text-stone-900">{String(selected.status).replace(/_/g, " ")}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Payment status</dt><dd className="mt-1 capitalize text-stone-900">{selected.paymentStatus}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Transaction ref</dt><dd className="mt-1 break-all text-stone-900">{selected.stripePaymentIntentId || selected.stripeSessionId || "Not available"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Order date</dt><dd className="mt-1 text-stone-900">{new Date(selected.createdAt).toLocaleString()}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-stone-500">Paid at</dt><dd className="mt-1 text-stone-900">{selected.paidAt ? new Date(selected.paidAt).toLocaleString() : "Not confirmed"}</dd></div>
              <div className="pt-2">
                <Link href={`/orders/${selected._id}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">Open order page</Link>
              </div>
              <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">Admin can monitor orders here. Payment is marked paid only by verified Stripe webhook events.</p>
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOrdersContent />
    </ProtectedRoute>
  );
}
