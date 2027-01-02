import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <h1 className="text-2xl font-semibold text-neutral-100">
        Invoice not found
      </h1>
      <p className="text-sm text-neutral-400">
        The requested invoice record could not be found.
      </p>
      <Link
        href="/dashboard/invoices"
        className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
      >
        Back to invoices
      </Link>
    </main>
  );
}
