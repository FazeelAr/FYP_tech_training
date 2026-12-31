import Link from "next/link";
import { lusitana } from "@/app/ui/fonts";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <h1 className={`${lusitana.className} text-2xl font-bold text-white`}>
        404 — Invoice Not Found
      </h1>
      <p className="text-slate-400">
        Could not find the requested invoice record.
      </p>
      <Link
        href="/dashboard/invoices"
        className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
      >
        Back to Invoices
      </Link>
    </main>
  );
}
