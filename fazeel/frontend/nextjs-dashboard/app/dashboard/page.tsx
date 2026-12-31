import clsx from "clsx";
import Link from "next/link";
import { fetchDashboardSummary, fetchInvoices, formatCurrency } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export default async function DashboardPage() {
  const [summary, invoices] = await Promise.all([
    fetchDashboardSummary(),
    fetchInvoices(),
  ]);

  const recentInvoices = invoices.slice(0, 3);

  return (
    <main>
      <h1 className={`${lusitana.className} mb-2 text-2xl font-bold text-white md:text-3xl`}>
        Dashboard
      </h1>
      <p className="mb-6 text-slate-400">
        Data below is fetched asynchronously in a Server Component using{" "}
        <code className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-sm text-sky-400">
          Promise.all()
        </code>
        .
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Collected</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold text-emerald-400`}>
            {formatCurrency(summary.totalPaid)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Pending</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold text-amber-400`}>
            {formatCurrency(summary.totalPending)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Total Invoices</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold text-white`}>
            {summary.totalInvoices}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Total Customers</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold text-white`}>
            {summary.totalCustomers}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className={`${lusitana.className} text-xl font-bold text-white`}>
            Latest Invoices
          </h2>
          <Link
            href="/dashboard/invoices"
            className="text-sm font-medium text-sky-400 hover:text-sky-300 hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900">
          {recentInvoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/dashboard/invoices/${invoice.id}`}
              className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-800/70"
            >
              <div>
                <p className="font-medium text-slate-100">{invoice.customerName}</p>
                <p className="text-xs text-slate-400">
                  {invoice.id} &middot; {invoice.date}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={clsx(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    invoice.status === "paid"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-slate-700/60 text-slate-300"
                  )}
                >
                  {invoice.status}
                </span>
                <span className="font-medium text-slate-100">
                  {formatCurrency(invoice.amount)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
