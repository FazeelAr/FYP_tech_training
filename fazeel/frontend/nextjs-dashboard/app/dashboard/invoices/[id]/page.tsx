import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchInvoiceById, fetchInvoices, formatCurrency } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

// Pre-generate known invoice detail routes at build time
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
    <main>
      <Link
        href="/dashboard/invoices"
        className="mb-4 inline-block text-sm font-medium text-blue-600 hover:underline"
      >
        &larr; Back to Invoices
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <p className="font-mono text-sm text-gray-500">{invoice.id}</p>
            <h1 className={`${lusitana.className} text-2xl font-bold md:text-3xl`}>
              {invoice.customerName}
            </h1>
          </div>
          <span
            className={clsx(
              "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium",
              {
                "bg-green-100 text-green-700": invoice.status === "paid",
                "bg-gray-100 text-gray-600": invoice.status === "pending",
              }
            )}
          >
            {invoice.status}
          </span>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Amount</dt>
            <dd className={`${lusitana.className} mt-1 text-2xl font-bold`}>
              {formatCurrency(invoice.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Date</dt>
            <dd className="mt-1 text-base text-gray-900">{invoice.date}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-gray-500">Description</dt>
            <dd className="mt-1 text-base text-gray-900">{invoice.description}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Customer Profile</dt>
            <dd className="mt-1">
              <Link
                href={`/dashboard/customers/${invoice.customerId}`}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                View {invoice.customerName} &rarr;
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
