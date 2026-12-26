import { Suspense } from "react";
import StateBox from "@/components/StateBox";
import ListingDetailClient from "./ListingDetailClient";

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading listing..." /></div>}>
      <ListingDetailClient />
    </Suspense>
  );
}
