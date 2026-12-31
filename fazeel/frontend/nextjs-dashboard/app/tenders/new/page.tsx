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
import { lusitana } from "@/app/ui/fonts";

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
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify login status."
          );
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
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
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start Stripe checkout"
      );
      setCheckingOut(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
    router.replace("/login");
  }

  if (authChecking) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl bg-slate-950 p-6 text-sm text-slate-400">
        Checking session...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 bg-slate-950 p-6 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <Link href="/dashboard" className="text-sm text-sky-400 hover:text-sky-300 hover:underline">
            &larr; Dashboard
          </Link>
          <h1 className={`${lusitana.className} mt-1 text-2xl font-bold text-white md:text-3xl`}>
            Upload Tender (Walking Skeleton)
          </h1>
          <p className="text-sm text-slate-400">
            Signed in as <span className="font-medium text-slate-200">{user?.email}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCheckout}
            disabled={checkingOut}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
          >
            {checkingOut ? "Redirecting..." : "Pay £10 (Stripe Test)"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
          >
            Log out
          </button>
        </div>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className={`${lusitana.className} text-xl font-bold text-white`}>
          New Tender Analysis Job
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Upload a <code className="font-mono text-sky-400">.pdf</code> or{" "}
          <code className="font-mono text-sky-400">.docx</code> tender. FastAPI queues a
          Celery job on Redis to parse text, extract{" "}
          <code className="font-mono text-sky-400">shall/must</code> requirements, and
          classify each clause with Claude.
        </p>

        <form onSubmit={handleUpload} className="mt-4 flex flex-wrap items-center gap-4">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:px-4 file:py-2 file:text-sm file:font-medium file:text-sky-300 hover:file:bg-indigo-500/30"
          />
          <button
            type="submit"
            disabled={uploading || !file}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-500 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload & Analyze"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-300">
            {error}
          </div>
        )}
      </section>

      <section>
        <h2 className={`${lusitana.className} mb-3 text-xl font-bold text-white`}>
          Your Uploaded Tenders
        </h2>

        {uploads.length === 0 ? (
          <p className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
            No tenders uploaded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900">
            {uploads.map((item) => (
              <Link
                key={item.id}
                href={`/tenders/${item.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/70"
              >
                <div>
                  <p className="font-medium text-slate-100">{item.filename}</p>
                  <p className="text-xs text-slate-400">
                    Job #{item.id} &middot;{" "}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={clsx(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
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
