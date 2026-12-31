import Link from "next/link";
import { lusitana } from "@/app/ui/fonts";

export default function CheckoutCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
        <h1 className={`${lusitana.className} text-2xl font-bold text-white`}>
          Checkout Cancelled
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          You cancelled the Stripe test checkout session.
        </p>
        <Link
          href="/tenders/new"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Back to Upload Tender
        </Link>
      </div>
    </main>
  );
}
