import Link from "next/link";
import { fetchCustomers } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export default async function CustomersPage() {
  const customers = await fetchCustomers();

  return (
    <main>
      <h1 className={`${lusitana.className} mb-4 text-2xl font-bold md:text-3xl`}>
        Customers
      </h1>
      <p className="mb-6 text-gray-600">
        Select a customer to view their dynamic profile route at{" "}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm">
          /dashboard/customers/[id]
        </code>
        .
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {customers.map((customer) => (
          <Link
            key={customer.id}
            href={`/dashboard/customers/${customer.id}`}
            className="rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-sky-50/40"
          >
            <p className="font-semibold text-gray-900">{customer.name}</p>
            <p className="text-sm text-gray-600">{customer.organization}</p>
            <p className="mt-2 text-xs text-gray-500">{customer.email}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
