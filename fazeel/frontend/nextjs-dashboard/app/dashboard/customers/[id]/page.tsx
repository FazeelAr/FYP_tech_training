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
        className="mb-4 inline-block text-sm font-medium text-sky-400 hover:text-sky-300 hover:underline"
      >
        &larr; Back to Customers
      </Link>

      <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h1 className={`${lusitana.className} text-2xl font-bold text-white md:text-3xl`}>
          {customer.name}
        </h1>
        <p className="mt-1 text-slate-300">{customer.organization}</p>
        <p className="mt-2 text-sm text-slate-400">{customer.email}</p>
      </div>

      <h2 className={`${lusitana.className} mb-3 text-xl font-bold text-white`}>
        Invoices ({customerInvoices.length})
      </h2>

      {customerInvoices.length === 0 ? (
        <p className="text-sm text-slate-400">No invoices for this customer yet.</p>
      ) : (
        <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900">
          {customerInvoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/dashboard/invoices/${invoice.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/70"
            >
              <div>
                <p className="font-mono text-sm font-medium text-sky-400">
                  {invoice.id}
                </p>
                <p className="text-xs text-slate-400">
                  {invoice.date} &middot; {invoice.description}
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
      )}
    </main>
  );
}
