import { Suspense } from "react";
import HomeClient from "./HomeClient";
import StateBox from "@/components/StateBox";

export default function Home() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><StateBox type="loading" title="Loading marketplace..." /></div>}>
      <HomeClient />
    </Suspense>
  );
}
