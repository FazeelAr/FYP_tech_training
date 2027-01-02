"use client";

import clsx from "clsx";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ApiError,
  type UploadedTenderDetail,
  getCurrentUser,
  getTenderReportPdfUrl,
  getUploadedTender,
} from "@/app/lib/skeleton-api";
import { lusitana } from "@/app/ui/fonts";

export default function UploadedTenderDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [tender, setTender] = useState<UploadedTenderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      try {
        const me = await getCurrentUser();
        if (!active) return;
        if (!me) {
          router.replace("/login");
          return;
        }

        const data = await getUploadedTender(id);
        if (!active) return;
        if (!data) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        setTender(data);
        setLoading(false);

        if (data.status === "processing") {
          pollTimer = setTimeout(() => {
            void load();
          }, 2000);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load tender");
        setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [id, router]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 bg-slate-950 p-6 text-slate-100">
      <Link
        href="/tenders/new"
        className="inline-block text-sm font-medium text-sky-400 hover:text-sky-300 hover:underline print:hidden"
      >
        &larr; Back to Upload Tender
      </Link>

      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Loading tender analysis...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && notFound && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
          <h1 className={`${lusitana.className} text-2xl font-bold text-white`}>
            Tender Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Could not find uploaded tender #{id}.
          </p>
        </div>
      )}

      {!loading && !error && tender && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div>
              <p className="font-mono text-xs text-slate-400">
                Job #{tender.id} &middot;{" "}
                {new Date(tender.created_at).toLocaleString()}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h1 className={`${lusitana.className} text-2xl font-bold text-white md:text-3xl`}>
                  {tender.filename}
                </h1>
                {tender.status === "done" && (
                  <>
                    <a
                      href={getTenderReportPdfUrl(tender.id)}
                      download
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 print:hidden"
                    >
                      Download PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 print:hidden"
                    >
                      Print
                    </button>
                  </>
                )}
              </div>
            </div>
            <span
              className={clsx(
                "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize",
                tender.status === "done"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : tender.status === "processing"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-red-500/15 text-red-300"
              )}
            >
              {tender.status}
            </span>
          </div>

          {tender.status === "processing" && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-sm text-amber-200">
              Celery worker is parsing this tender and classifying clauses with
              Claude. Polling automatically every 2 seconds...
            </div>
          )}

          {tender.status === "failed" && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-300">
              <p className="font-medium">Processing failed</p>
              {tender.error_message && (
                <p className="mt-1 font-mono text-xs text-red-300/90">
                  {tender.error_message}
                </p>
              )}
            </div>
          )}

          {tender.status === "done" && (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                <thead className="bg-slate-900/90 font-medium text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Requirement Text</th>
                    <th className="px-4 py-3">Outcome</th>
                    <th className="px-4 py-3">Citation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {tender.requirements.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-6 text-center text-slate-400"
                      >
                        No shall/must requirements were extracted from this
                        tender.
                      </td>
                    </tr>
                  ) : (
                    tender.requirements.map((req) => (
                      <tr key={req.id} className="align-top hover:bg-slate-800/40">
                        <td className="px-4 py-3 text-slate-100">
                          {req.requirement_text}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={clsx(
                              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                              req.outcome === "hard_bar"
                                ? "bg-red-500/15 text-red-300"
                                : req.outcome ===
                                  "onshore_data_offshore_dev_possible"
                                ? "bg-amber-500/15 text-amber-300"
                                : req.outcome === "disclosure_only"
                                ? "bg-sky-500/15 text-sky-300"
                                : "bg-emerald-500/15 text-emerald-300"
                            )}
                          >
                            {req.outcome}
                          </span>
                          {req.confidence && (
                            <p className="mt-1 text-xs text-slate-500">
                              conf: {req.confidence}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          &ldquo;{req.citation}&rdquo;
                          {!req.citation_is_verbatim && (
                            <p className="mt-1 text-xs font-medium text-red-400">
                              Not an exact verbatim substring
                            </p>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
