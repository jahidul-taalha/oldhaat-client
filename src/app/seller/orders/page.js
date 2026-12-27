"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

const formatMoney = (amount, currency = "bdt") => {
  const cur = String(currency || "bdt").toLowerCase();
  const n = Number(amount || 0);
  if (cur === "bdt") return `\u09F3${n.toLocaleString("en-BD")}`;
  return `${n.toFixed(2)} ${cur.toUpperCase()}`;
};

const NEXT_STATUS = { paid: "confirmed", confirmed: "shipped", shipped: "delivered" };
const LABELS = { confirmed: "Confirm order", shipped: "Mark shipped", delivered: "Mark delivered" };

function SellerOrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/orders/seller");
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
        const res = await apiRequest("/orders/seller");
        if (!cancelled) setOrders(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const updateStatus = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setBusyId(order._id);
    setActionError("");
    try {
      const res = await apiRequest(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? { ...o, ...res.data } : o)));
      toast.success(`Order marked as ${next}.`);
    } catch (err) {
      const message = err.message || "Could not update order status";
      setActionError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Seller orders</h1>
          <p className="mt-1 text-sm text-stone-600">Orders for your listings. Update fulfillment only after payment is verified.</p>
        </div>
        <button type="button" onClick={load} className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Refresh</button>
      </div>

      {actionError && <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</div>}

      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading orders..." /> : error ? <StateBox type="error" title="Could not load orders" message={error} /> : orders.length === 0 ? <StateBox type="empty" title="No orders yet" message="Orders for your listings will appear here." /> : (
          <div className="space-y-3">
            {orders.map((order) => {
              const next = NEXT_STATUS[order.status];
              const canUpdate = order.paymentStatus === "paid" && next;
              return (
                <div key={order._id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-stone-900">{order.listingSnapshot?.title || "Listing"}</p>
                      <p className="mt-1 text-sm text-stone-600">
                        {formatMoney(order.amount, order.currency)} • Qty: {order.quantity || order.listingSnapshot?.quantity || 1}
                      </p>
                      <p className="mt-1 text-sm text-stone-600">Buyer ID: <span className="font-mono text-xs">{String(order.buyerId)}</span></p>
                      <p className="mt-1 text-xs text-stone-500">Placed {new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">{String(order.status).replace(/_/g, " ")}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{order.paymentStatus}</span>
                      {canUpdate && (
                        <button type="button" disabled={busyId === order._id} onClick={() => updateStatus(order)} className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-70">
                          {busyId === order._id ? "Updating..." : LABELS[next]}
                        </button>
                      )}
                      <Link href={`/orders/${order._id}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">Details</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SellerOrdersPage() {
  return <ProtectedRoute allowedRoles={["seller", "admin"]}><SellerOrdersContent /></ProtectedRoute>;
}
