import { Suspense } from "react";
import StateBox from "@/components/StateBox";
import EditListingClient from "./EditListingClient";

export default function EditListingPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading listing..." /></div>}>
      <EditListingClient />
    </Suspense>
  );
}
