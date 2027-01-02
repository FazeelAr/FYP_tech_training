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
        setError("Unable to load this tender analysis right now. Please try again.");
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
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 bg-[#0f1115] p-5 text-neutral-100 md:p-8">
      <Link
        href="/tenders/new"
        className="inline-block text-sm font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300 print:hidden"
      >
        Back to uploaded tenders
      </Link>

      {loading && (
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
          Loading tender analysis...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && notFound && (
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6">
          <h1 className="text-xl font-semibold text-neutral-100">
            Tender not found
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            The requested tender analysis could not be found.
          </p>
        </div>
      )}

      {!loading && !error && tender && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-neutral-800 bg-[#161920] p-6">
            <div className="min-w-0">
              <p className="font-mono text-xs text-neutral-400">
                Job #{tender.id} &middot;{" "}
                {new Date(tender.created_at).toLocaleString()}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="break-all text-2xl font-semibold text-neutral-100">
                  {tender.filename}
                </h1>
                {tender.status === "done" && (
                  <>
                    <a
                      href={getTenderReportPdfUrl(tender.id)}
                      download
                      className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 print:hidden"
                    >
                      Download PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-lg border border-neutral-700 bg-transparent px-3.5 py-1.5 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800 print:hidden"
                    >
                      Print
                    </button>
                  </>
                )}
              </div>
            </div>
            <span
              className={clsx(
                "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium capitalize",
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
            <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">
              Analysis is in progress. This page refreshes automatically when
              results are ready.
            </div>
          )}

          {tender.status === "failed" && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-300">
              <p className="font-medium">Analysis failed</p>
              <p className="mt-1 text-red-300/90">
                We could not complete processing for this document. Please try
                uploading it again later.
              </p>
            </div>
          )}

          {tender.status === "done" && (
            <div className="overflow-x-auto rounded-lg border border-neutral-800 bg-[#161920]">
              <table className="min-w-full divide-y divide-neutral-800 text-left text-sm">
                <thead className="bg-[#1b1f28] font-medium text-neutral-300">
                  <tr>
                    <th className="px-4 py-3">Requirement text</th>
                    <th className="px-4 py-3">Outcome</th>
                    <th className="px-4 py-3">Citation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {tender.requirements.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-6 text-neutral-400"
                      >
                        No mandatory requirements were identified in this document.
                      </td>
                    </tr>
                  ) : (
                    tender.requirements.map((req) => (
                      <tr
                        key={req.id}
                        className="align-top transition-colors duration-150 hover:bg-neutral-800/40"
                      >
                        <td className="px-4 py-3 text-neutral-100">
                          {req.requirement_text}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={clsx(
                              "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium",
                              req.outcome === "hard_bar"
                                ? "bg-red-500/15 text-red-300"
                                : req.outcome ===
                                  "onshore_data_offshore_dev_possible"
                                ? "bg-amber-500/15 text-amber-300"
                                : req.outcome === "disclosure_only"
                                ? "bg-blue-500/15 text-blue-300"
                                : "bg-emerald-500/15 text-emerald-300"
                            )}
                          >
                            {req.outcome}
                          </span>
                          {req.confidence && (
                            <p className="mt-1 text-xs text-neutral-400">
                              Confidence: {req.confidence}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-neutral-300">
                          &ldquo;{req.citation}&rdquo;
                          {!req.citation_is_verbatim && (
                            <p className="mt-1 text-xs font-medium text-red-400">
                              Citation does not match source verbatim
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
