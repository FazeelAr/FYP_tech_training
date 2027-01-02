import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchCustomerById,
  fetchCustomers,
  fetchInvoicesByCustomer,
  formatCurrency,
} from "@/app/lib/data";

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

  const [customer, customerInvoices] = await Promise.all([
    fetchCustomerById(id),
    fetchInvoicesByCustomer(id),
  ]);

  if (!customer) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <Link
        href="/dashboard/customers"
        className="inline-block text-sm font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
      >
        Back to customers
      </Link>

      <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6">
        <h1 className="text-2xl font-semibold text-neutral-100">
          {customer.name}
        </h1>
        <p className="mt-1 text-sm text-neutral-300">{customer.organization}</p>
        <p className="mt-2 text-sm text-neutral-400">{customer.email}</p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-neutral-100">
          Invoices ({customerInvoices.length})
        </h2>

        {customerInvoices.length === 0 ? (
          <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
            No invoices are recorded for this customer yet.{" "}
            <Link
              href="/dashboard/invoices"
              className="font-medium text-blue-400 hover:underline"
            >
              View all invoices
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-neutral-800 rounded-lg border border-neutral-800 bg-[#161920]">
            {customerInvoices.map((invoice) => (
              <Link
                key={invoice.id}
                href={`/dashboard/invoices/${invoice.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-neutral-800/50"
              >
                <div className="min-w-0">
                  <p className="font-mono text-sm font-medium text-blue-400">
                    {invoice.id}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {invoice.date} &middot; {invoice.description}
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
        )}
      </section>
    </main>
  );
}
