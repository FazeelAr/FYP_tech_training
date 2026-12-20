import { Suspense } from "react";
import TenderDetail from "@/app/ui/tenders/tender-detail";

export default function TenderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading tender notice...
        </div>
      }
    >
      <TenderDetail />
    </Suspense>
  );
}
