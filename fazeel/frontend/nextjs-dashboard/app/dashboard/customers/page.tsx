import Link from "next/link";
import { fetchCustomers } from "@/app/lib/data";
import { lusitana } from "@/app/ui/fonts";

export default async function CustomersPage() {
  const customers = await fetchCustomers();

  return (
    <main>
      <h1 className={`${lusitana.className} mb-2 text-2xl font-bold text-white md:text-3xl`}>
        Customers
      </h1>
      <p className="mb-6 text-slate-400">
        Select a customer to view their dynamic profile route at{" "}
        <code className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-sm text-sky-400">
          /dashboard/customers/[id]
        </code>
        .
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {customers.map((customer) => (
          <Link
            key={customer.id}
            href={`/dashboard/customers/${customer.id}`}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-indigo-500/50 hover:bg-slate-800/70"
          >
            <p className="font-semibold text-white">{customer.name}</p>
            <p className="text-sm text-slate-300">{customer.organization}</p>
            <p className="mt-2 text-xs text-slate-400">{customer.email}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
