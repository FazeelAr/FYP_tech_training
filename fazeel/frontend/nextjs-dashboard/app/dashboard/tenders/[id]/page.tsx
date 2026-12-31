import { Suspense } from "react";
import TenderDetail from "@/app/ui/tenders/tender-detail";

export default function TenderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Loading tender notice...
        </div>
      }
    >
      <TenderDetail />
    </Suspense>
  );
}
