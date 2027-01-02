"use client";

import Link from "next/link";
import { useId } from "react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const id = useId();
  const referenceId = `ERR-${id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || "REQ"}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f1115] p-6 text-neutral-100">
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-[#161920] p-6">
        <h1 className="text-xl font-semibold text-neutral-100">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          An unexpected error occurred while loading this page. You can try
          again or return to the dashboard.
        </p>
        <p className="mt-4 text-xs text-neutral-500">
          Support reference: <span className="font-mono text-neutral-300">{referenceId}</span>
        </p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="rounded-lg border border-neutral-700 bg-transparent px-4 py-2 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
