import Link from "next/link";
import { fetchCustomers } from "@/app/lib/data";

export default async function CustomersPage() {
  const customers = await fetchCustomers();

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-100">
          Customers
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Select a customer to view their organization details and invoices.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {customers.map((customer) => (
          <Link
            key={customer.id}
            href={`/dashboard/customers/${customer.id}`}
            className="rounded-lg border border-neutral-800 bg-[#161920] p-5 transition-colors duration-150 hover:border-neutral-700 hover:bg-neutral-800/50"
          >
            <p className="font-medium text-neutral-100">{customer.name}</p>
            <p className="mt-1 text-sm text-neutral-300">{customer.organization}</p>
            <p className="mt-2 text-xs text-neutral-400">{customer.email}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
