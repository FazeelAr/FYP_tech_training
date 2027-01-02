import { Suspense } from "react";
import TenderDetail from "@/app/ui/tenders/tender-detail";

export default function TenderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
          Loading tender notice...
        </div>
      }
    >
      <TenderDetail />
    </Suspense>
  );
}
