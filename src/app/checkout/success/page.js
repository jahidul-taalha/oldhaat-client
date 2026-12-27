"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) { Promise.resolve().then(() => { setError("Missing order ID"); setLoading(false); }); return; }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await apiRequest(`/payments/status/${orderId}`);
        if (!cancelled) setStatus(res.data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not verify payment status");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    const timer = setInterval(load, 3000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [orderId]);

  if (loading) return <StateBox type="loading" title="Checking payment status..." message="We confirm payment from Stripe webhooks, not this redirect." />;
  if (error) return <StateBox type="error" title="Could not verify payment" message={error} />;

  const paid = status?.paymentStatus === "paid";

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
      <p className={`text-sm font-medium ${paid ? "text-emerald-700" : "text-amber-700"}`}>{paid ? "Payment confirmed" : "Payment pending confirmation"}</p>
      <h1 className="mt-2 text-2xl font-semibold text-stone-900">{paid ? "Order paid successfully" : "Waiting for payment confirmation"}</h1>
      <p className="mt-3 text-sm text-stone-600">
        {paid
          ? "Your payment was verified by Stripe webhook and the order is marked as paid."
          : "If you completed payment, this page will update once the Stripe webhook confirms it. Do not treat this redirect alone as confirmation."}
      </p>
      {status?.listing && (
        <div className="mt-6 rounded-xl bg-stone-50 p-4 text-left">
          <p className="font-medium text-stone-900">{status.listing.title}</p>
          <p className="mt-1 text-sm text-stone-600">Amount: {String(status.currency || "bdt").toLowerCase() === "bdt" ? `\u09F3${Number(status.amount).toLocaleString("en-BD")}` : `${Number(status.amount).toFixed(2)} ${String(status.currency || "usd").toUpperCase()}`}</p>
          <p className="mt-1 text-sm text-stone-600">Order status: {status.status}</p>
        </div>
      )}
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {orderId && <Link href={`/orders/${orderId}`} className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700">View order</Link>}
        <Link href="/orders" className="rounded-md border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">My orders</Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer", "admin"]}>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Suspense fallback={<StateBox type="loading" title="Loading..." />}>
          <SuccessContent />
        </Suspense>
      </div>
    </ProtectedRoute>
  );
}
