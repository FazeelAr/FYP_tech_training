import clsx from "clsx";
import Link from "next/link";
import { fetchInvoices, formatCurrency } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export default async function InvoicesPage() {
  const invoices = await fetchInvoices();

  return (
    <main>
      <h1 className={`${lusitana.className} mb-2 text-2xl font-bold text-white md:text-3xl`}>
        Invoices
      </h1>
      <p className="mb-6 text-slate-400">
        Select an invoice ID to open its dynamic route at{" "}
        <code className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-sm text-sky-400">
          /dashboard/invoices/[id]
        </code>
        .
      </p>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
          <thead className="bg-slate-900/90 font-medium text-slate-300">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-slate-800/60">
                <td className="px-4 py-3 font-mono">
                  <Link
                    href={`/dashboard/invoices/${invoice.id}`}
                    className="text-sky-400 hover:text-sky-300 hover:underline"
                  >
                    {invoice.id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/customers/${invoice.customerId}`}
                    className="text-slate-200 hover:text-sky-300 hover:underline"
                  >
                    {invoice.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-400">{invoice.date}</td>
                <td className="px-4 py-3 text-slate-100">{formatCurrency(invoice.amount)}</td>
                <td className="px-4 py-3">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
