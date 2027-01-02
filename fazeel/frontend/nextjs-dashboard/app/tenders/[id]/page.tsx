import { Suspense } from "react";
import UploadedTenderDetail from "@/app/ui/tenders/uploaded-tender-detail";

export default function UploadedTenderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-screen max-w-5xl bg-[#0f1115] p-6 text-sm text-neutral-400">
          Loading tender analysis...
        </div>
      }
    >
      <UploadedTenderDetail />
    </Suspense>
  );
}
