import clsx from "clsx";
import Link from "next/link";
import { fetchDashboardSummary, fetchInvoices, formatCurrency } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

// Server Component: fetches data in parallel using Promise.all
export default async function DashboardPage() {
  const [summary, invoices] = await Promise.all([
    fetchDashboardSummary(),
    fetchInvoices(),
  ]);

  const recentInvoices = invoices.slice(0, 3);

  return (
    <main>
      <h1 className={`${lusitana.className} mb-4 text-2xl font-bold md:text-3xl`}>
        Dashboard
      </h1>
      <p className="mb-6 text-gray-600">
        Data below is fetched asynchronously in a Server Component using{" "}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm">
          Promise.all()
        </code>
        .
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Collected</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold`}>
            {formatCurrency(summary.totalPaid)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold`}>
            {formatCurrency(summary.totalPending)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Total Invoices</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold`}>
            {summary.totalInvoices}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Total Customers</p>
          <p className={`${lusitana.className} mt-2 text-2xl font-bold`}>
            {summary.totalCustomers}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className={`${lusitana.className} text-xl font-bold`}>
            Latest Invoices
          </h2>
          <Link
            href="/dashboard/invoices"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {recentInvoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/dashboard/invoices/${invoice.id}`}
              className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-gray-50"
            >
              <div>
                <p className="font-medium text-gray-900">{invoice.customerName}</p>
                <p className="text-xs text-gray-500">
                  {invoice.id} &middot; {invoice.date}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={clsx(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    {
                      "bg-green-100 text-green-700": invoice.status === "paid",
                      "bg-gray-100 text-gray-600": invoice.status === "pending",
                    }
                  )}
                >
                  {invoice.status}
                </span>
                <span className="font-medium">{formatCurrency(invoice.amount)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
