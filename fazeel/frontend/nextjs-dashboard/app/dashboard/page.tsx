import clsx from "clsx";
import Link from "next/link";
import { fetchDashboardSummary, fetchInvoices, formatCurrency } from "@/app/lib/data";

export default async function DashboardPage() {
  const [summary, invoices] = await Promise.all([
    fetchDashboardSummary(),
    fetchInvoices(),
  ]);

  const recentInvoices = invoices.slice(0, 3);

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Summary of billing activity, customers, and open invoice balances.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-5">
          <p className="text-sm text-neutral-400">Collected</p>
          <p className="mt-2 text-2xl font-semibold text-neutral-100">
            {formatCurrency(summary.totalPaid)}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-5">
          <p className="text-sm text-neutral-400">Pending</p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {formatCurrency(summary.totalPending)}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-5">
          <p className="text-sm text-neutral-400">Total invoices</p>
          <p className="mt-2 text-2xl font-semibold text-neutral-100">
            {summary.totalInvoices}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-5">
          <p className="text-sm text-neutral-400">Total customers</p>
          <p className="mt-2 text-2xl font-semibold text-neutral-100">
            {summary.totalCustomers}
          </p>
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-neutral-100">
            Latest invoices
          </h2>
          <Link
            href="/dashboard/invoices"
            className="text-sm font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-neutral-800 rounded-lg border border-neutral-800 bg-[#161920]">
          {recentInvoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/dashboard/invoices/${invoice.id}`}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-neutral-800/50"
            >
              <div className="min-w-0">
                <p className="font-medium text-neutral-100">{invoice.customerName}</p>
                <p className="text-xs text-neutral-400">
                  {invoice.id} &middot; {invoice.date}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={clsx(
                    "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize",
                    invoice.status === "paid"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  )}
                >
                  {invoice.status}
                </span>
                <span className="font-medium text-neutral-100">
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
