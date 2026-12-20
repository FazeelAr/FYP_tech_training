import clsx from "clsx";
import Link from "next/link";
import { fetchInvoices, formatCurrency } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export default async function InvoicesPage() {
  const invoices = await fetchInvoices();

  return (
    <main>
      <h1 className={`${lusitana.className} mb-4 text-2xl font-bold md:text-3xl`}>
        Invoices
      </h1>
      <p className="mb-6 text-gray-600">
        Select an invoice ID to open its dynamic route at{" "}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm">
          /dashboard/invoices/[id]
        </code>
        .
      </p>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 font-medium text-gray-700">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono">
                  <Link
                    href={`/dashboard/invoices/${invoice.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {invoice.id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/customers/${invoice.customerId}`}
                    className="hover:text-blue-600 hover:underline"
                  >
                    {invoice.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-500">{invoice.date}</td>
                <td className="px-4 py-3">{formatCurrency(invoice.amount)}</td>
                <td className="px-4 py-3">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
