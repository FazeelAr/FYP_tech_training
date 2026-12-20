import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchCustomerById,
  fetchCustomers,
  fetchInvoicesByCustomer,
  formatCurrency,
} from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export async function generateStaticParams() {
  const customers = await fetchCustomers();
  return customers.map((customer) => ({ id: customer.id }));
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Parallel data fetching for customer profile and related invoices
  const [customer, customerInvoices] = await Promise.all([
    fetchCustomerById(id),
    fetchInvoicesByCustomer(id),
  ]);

  if (!customer) {
    notFound();
  }

  return (
    <main>
      <Link
        href="/dashboard/customers"
        className="mb-4 inline-block text-sm font-medium text-blue-600 hover:underline"
      >
        &larr; Back to Customers
      </Link>

      <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h1 className={`${lusitana.className} text-2xl font-bold md:text-3xl`}>
          {customer.name}
        </h1>
        <p className="mt-1 text-gray-600">{customer.organization}</p>
        <p className="mt-2 text-sm text-gray-500">{customer.email}</p>
      </div>

      <h2 className={`${lusitana.className} mb-3 text-xl font-bold`}>
        Invoices ({customerInvoices.length})
      </h2>

      {customerInvoices.length === 0 ? (
        <p className="text-sm text-gray-500">No invoices for this customer yet.</p>
      ) : (
        <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {customerInvoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/dashboard/invoices/${invoice.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              <div>
                <p className="font-mono text-sm font-medium text-blue-600">
                  {invoice.id}
                </p>
                <p className="text-xs text-gray-500">
                  {invoice.date} &middot; {invoice.description}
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
      )}
    </main>
  );
}
