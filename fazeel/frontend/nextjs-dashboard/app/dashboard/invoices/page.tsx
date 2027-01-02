import clsx from "clsx";
import Link from "next/link";
import { fetchInvoices, formatCurrency } from "@/app/lib/data";

export default async function InvoicesPage() {
  const invoices = await fetchInvoices();

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">
          Invoices
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Select an invoice to view its full billing record and status.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-800 bg-[#161920]">
        <table className="min-w-full divide-y divide-neutral-800 text-left text-sm">
          <thead className="bg-[#1b1f28] font-medium text-neutral-300">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {invoices.map((invoice) => (
              <tr
                key={invoice.id}
                className="transition-colors duration-150 hover:bg-neutral-800/50"
              >
                <td className="px-4 py-3 font-mono">
                  <Link
                    href={`/dashboard/invoices/${invoice.id}`}
                    className="text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    {invoice.id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/customers/${invoice.customerId}`}
                    className="text-neutral-200 hover:text-neutral-100 hover:underline"
                  >
                    {invoice.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-neutral-400">{invoice.date}</td>
                <td className="px-4 py-3 text-neutral-100">
                  {formatCurrency(invoice.amount)}
                </td>
                <td className="px-4 py-3">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
