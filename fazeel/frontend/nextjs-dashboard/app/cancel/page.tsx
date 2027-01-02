import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f1115] p-6 text-neutral-100">
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-[#161920] p-6 text-center">
        <h1 className="text-xl font-semibold text-neutral-100">
          Checkout cancelled
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          Your checkout session was cancelled before completion.
        </p>
        <Link
          href="/tenders/new"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
        >
          Back to uploaded tenders
        </Link>
      </div>
    </main>
  );
}
