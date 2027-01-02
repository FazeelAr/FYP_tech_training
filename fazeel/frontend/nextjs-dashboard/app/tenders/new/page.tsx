"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  type AuthUser,
  type UploadedTenderSummary,
  createCheckoutSession,
  getCurrentUser,
  listUploadedTenders,
  logoutUser,
  uploadTender,
} from "@/app/lib/skeleton-api";

export default function NewTenderPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<UploadedTenderSummary[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await getCurrentUser();
        if (!active) return;
        if (!me) {
          router.replace("/login");
          return;
        }
        setUser(me);
        const list = await listUploadedTenders();
        if (active) setUploads(list);
      } catch {
        if (active) {
          setError("Unable to verify your session right now. Please try again.");
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please select a .pdf or .docx file first.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const result = await uploadTender(file);
      router.push(`/tenders/${result.tender_id}`);
    } catch {
      setError("Unable to upload this file right now. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleCheckout() {
    setCheckingOut(true);
    setError(null);
    try {
      const { url } = await createCheckoutSession();
      window.location.href = url;
    } catch {
      setError("Unable to start checkout right now. Please try again.");
      setCheckingOut(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
    router.replace("/login");
  }

  if (authChecking) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl bg-[#0f1115] p-6 text-sm text-neutral-400">
        Checking session...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 bg-[#0f1115] p-5 text-neutral-100 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <Link
            href="/dashboard"
            className="text-sm text-blue-400 transition-colors duration-150 hover:text-blue-300"
          >
            Back to dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
            Upload tender
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Signed in as <span className="font-medium text-neutral-200">{user?.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCheckout}
            disabled={checkingOut}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 disabled:opacity-60"
          >
            {checkingOut ? "Redirecting..." : "Pay £10"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-neutral-700 bg-transparent px-3 py-2 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Log out
          </button>
        </div>
      </header>

      <section className="rounded-lg border border-neutral-800 bg-[#161920] p-6">
        <h2 className="text-lg font-semibold text-neutral-100">
          New tender analysis
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Upload a PDF or Word (.docx) document to extract mandatory requirements
          and review compliance classifications with citations.
        </p>

        <form onSubmit={handleUpload} className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block max-w-full text-sm text-neutral-300 file:mr-4 file:rounded-md file:border file:border-neutral-700 file:bg-[#0f1115] file:px-3 file:py-2 file:text-sm file:font-medium file:text-neutral-200 hover:file:bg-neutral-800"
          />
          <button
            type="submit"
            disabled={uploading || !file}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload and analyze"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-md border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-300">
            {error}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-neutral-100">
          Uploaded tenders
        </h2>

        {uploads.length === 0 ? (
          <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
            No tender documents have been uploaded yet.
          </div>
        ) : (
          <div className="divide-y divide-neutral-800 rounded-lg border border-neutral-800 bg-[#161920]">
            {uploads.map((item) => (
              <Link
                key={item.id}
                href={`/tenders/${item.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-neutral-800/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-neutral-100">{item.filename}</p>
                  <p className="text-xs text-neutral-400">
                    Job #{item.id} &middot;{" "}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={clsx(
                    "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize",
                    item.status === "done"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : item.status === "processing"
                      ? "bg-amber-500/15 text-amber-300"
                      : "bg-red-500/15 text-red-300"
                  )}
                >
                  {item.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
