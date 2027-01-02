"use client";

import { useId } from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const id = useId();
  const referenceId = `ERR-${id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || "SYS"}`;

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#0f1115] p-6 font-sans text-neutral-100 antialiased">
        <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-[#161920] p-6">
          <h1 className="text-xl font-semibold text-neutral-100">
            Unable to load application
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            A critical error interrupted this request. Please try again.
          </p>
          <p className="mt-4 text-xs text-neutral-500">
            Support reference: <span className="font-mono text-neutral-300">{referenceId}</span>
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
