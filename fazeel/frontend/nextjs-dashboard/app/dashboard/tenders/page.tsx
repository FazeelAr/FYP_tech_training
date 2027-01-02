import TendersBrowser from "@/app/ui/tenders/tenders-browser";

export default function TendersPage() {
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">
          Tender notices
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Search and filter published tender notices by keyword, category,
          organization, or status.
        </p>
      </div>

      <TendersBrowser />
    </main>
  );
}
