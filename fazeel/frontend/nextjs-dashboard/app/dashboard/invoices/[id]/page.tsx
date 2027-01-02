import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchInvoiceById, fetchInvoices, formatCurrency } from "@/app/lib/data";

export async function generateStaticParams() {
  const invoices = await fetchInvoices();
  return invoices.map((invoice) => ({ id: invoice.id }));
}

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await fetchInvoiceById(id);

  if (!invoice) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <Link
        href="/dashboard/invoices"
        className="inline-block text-sm font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
      >
        Back to invoices
      </Link>

      <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
          <div>
            <p className="font-mono text-sm text-neutral-400">{invoice.id}</p>
            <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
              {invoice.customerName}
            </h1>
          </div>
          <span
            className={clsx(
              "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium capitalize",
              invoice.status === "paid"
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-amber-500/15 text-amber-300"
            )}
          >
            {invoice.status}
          </span>
        </div>

        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-neutral-400">Amount</dt>
            <dd className="mt-1 text-2xl font-semibold text-neutral-100">
              {formatCurrency(invoice.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-400">Date</dt>
            <dd className="mt-1 text-base text-neutral-100">{invoice.date}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-neutral-400">Description</dt>
            <dd className="mt-1 text-sm text-neutral-200">{invoice.description}</dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-400">Customer profile</dt>
            <dd className="mt-1">
              <Link
                href={`/dashboard/customers/${invoice.customerId}`}
                className="text-sm font-medium text-blue-400 hover:text-blue-300 hover:underline"
              >
                View {invoice.customerName}
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
