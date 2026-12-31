import TendersBrowser from "@/app/ui/tenders/tenders-browser";
import { lusitana } from "@/app/ui/fonts";

export default function TendersPage() {
  return (
    <main>
      <h1 className={`${lusitana.className} mb-2 text-2xl font-bold text-white md:text-3xl`}>
        Tender Notices
      </h1>
      <p className="mb-6 text-slate-400">
        Live tender notices fetched, searched, and filtered from the FastAPI
        backend (<code className="font-mono text-sm text-sky-400">GET /tenders/search</code>).
      </p>

      <TendersBrowser />
    </main>
  );
}
