"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

const formatMoney = (amount, currency) => {
  const cur = String(currency || "bdt").toLowerCase();
  const n = Number(amount);
  if (cur === "bdt") return `\u09F3${n.toLocaleString("en-BD")}`;
  return `${n.toFixed(2)} ${cur.toUpperCase()}`;
};

function OrderDetailContent() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await apiRequest(`/orders/${id}`);
        if (!cancelled) setOrder(res.data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load order");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    const timer = setInterval(() => {
      if (!cancelled) load();
    }, 5000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [id]);

  const canConfirmDelivery =
    user?.role === "buyer" &&
    order &&
    String(order.buyerId) === String(user.id) &&
    order.status === "shipped" &&
    order.paymentStatus === "paid";

  const handleConfirmDelivery = async () => {
    if (!window.confirm("Confirm that you received this order?")) return;
    setConfirming(true);
    try {
      const res = await apiRequest(`/orders/${id}/confirm-delivery`, { method: "PATCH" });
      setOrder(res.data);
      toast.success("Delivery confirmed.");
    } catch (err) {
      toast.error(err.message || "Could not confirm delivery");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading order..." /></div>;
  if (error || !order) return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><StateBox type="error" title="Order unavailable" message={error} action={<Link href="/orders" className="font-medium text-amber-700">Back to orders</Link>} /></div>;

  const qty = order.quantity || order.listingSnapshot?.quantity || 1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/orders" className="text-sm font-medium text-amber-700 hover:text-amber-800">← Back to orders</Link>
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-stone-500">Order</p>
            <h1 className="mt-1 text-2xl font-semibold text-stone-900">{order.listingSnapshot?.title || "Listing"}</h1>
            <p className="mt-2 text-sm text-stone-600">Placed {new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">{String(order.status).replace(/_/g, " ")}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{order.paymentStatus}</span>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Amount</dt><dd className="mt-1 text-sm text-stone-900">{formatMoney(order.amount, order.currency)}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Quantity</dt><dd className="mt-1 text-sm text-stone-900">{qty}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Transaction ref</dt><dd className="mt-1 break-all text-sm text-stone-900">{order.stripePaymentIntentId || order.stripeSessionId || "Not available"}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Payment</dt><dd className="mt-1 text-sm text-stone-900">{order.paymentStatus}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Listing ID</dt><dd className="mt-1 break-all text-sm text-stone-900">{String(order.listingId)}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-stone-500">Paid at</dt><dd className="mt-1 text-sm text-stone-900">{order.paidAt ? new Date(order.paidAt).toLocaleString() : "Not confirmed"}</dd></div>
          {order.deliveredAt && <div><dt className="text-xs uppercase tracking-wide text-stone-500">Delivered at</dt><dd className="mt-1 text-sm text-stone-900">{new Date(order.deliveredAt).toLocaleString()}</dd></div>}
        </dl>

        {order.paymentStatus !== "paid" && (
          <p className="mt-6 rounded-md bg-amber-50 p-3 text-sm text-amber-800">Payment status is updated only after verified Stripe webhook events.</p>
        )}

        {canConfirmDelivery && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-medium text-emerald-900">Order shipped</p>
            <p className="mt-1 text-sm text-emerald-800">If you have received this order, confirm delivery.</p>
            <button
              type="button"
              onClick={handleConfirmDelivery}
              disabled={confirming}
              className="mt-3 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-70"
            >
              {confirming ? "Confirming..." : "Confirm delivery"}
            </button>
          </div>
        )}

        <div className="mt-6">
          <Link href={`/listings/${order.listingId}`} className="text-sm font-medium text-amber-700 hover:text-amber-800">View listing</Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  return <ProtectedRoute><OrderDetailContent /></ProtectedRoute>;
}
