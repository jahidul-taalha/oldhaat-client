"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";

function CancelContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
      <p className="text-sm font-medium text-amber-700">Checkout cancelled</p>
      <h1 className="mt-2 text-2xl font-semibold text-stone-900">Payment was not completed</h1>
      <p className="mt-3 text-sm text-stone-600">No payment was confirmed. If a checkout session expired, the reserved listing will be released after webhook confirmation.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {orderId && <Link href={`/orders/${orderId}`} className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700">View order</Link>}
        <Link href="/" className="rounded-md border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Back to marketplace</Link>
      </div>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer", "admin"]}>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Suspense fallback={<StateBox type="loading" title="Loading..." />}>
          <CancelContent />
        </Suspense>
      </div>
    </ProtectedRoute>
  );
}
