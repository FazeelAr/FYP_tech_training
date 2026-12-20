import TendersBrowser from "@/app/ui/tenders/tenders-browser";
import { lusitana } from "@/app/ui/fonts";

export default function TendersPage() {
  return (
    <main>
      <h1 className={`${lusitana.className} mb-2 text-2xl font-bold md:text-3xl`}>
        Tender Notices
      </h1>
      <p className="mb-6 text-gray-600">
        Live tender notices fetched, searched, and filtered from the FastAPI
        backend (<code className="font-mono text-sm">GET /tenders/search</code>).
      </p>

      <TendersBrowser />
    </main>
  );
}
