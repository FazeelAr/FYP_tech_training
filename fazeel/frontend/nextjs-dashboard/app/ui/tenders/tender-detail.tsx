"use client";

import clsx from "clsx";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { TenderNotice } from "@/app/lib/definitions";
import {
  API_BASE_URL,
  fetchTenderById,
  formatBudget,
} from "@/app/lib/tenders-api";
import { lusitana } from "@/app/ui/fonts";

export default function TenderDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [notice, setNotice] = useState<TenderNotice | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;
    setLoading(true);
    setNotFound(false);
    setError(null);

    fetchTenderById(id)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setNotFound(true);
        } else {
          setNotice(data);
        }
      })
      .catch((err) => {
        if (!active) return;
        const message = err instanceof Error ? err.message : "Failed to load notice";
        setError(`Could not reach FastAPI backend at ${API_BASE_URL}. (${message})`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main>
      <Link
        href="/dashboard/tenders"
        className="mb-4 inline-block text-sm font-medium text-sky-400 hover:text-sky-300 hover:underline"
      >
        &larr; Back to Tender Notices
      </Link>

      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Loading tender notice...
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
            Tender Notice Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            No tender notice with ID <code className="font-mono text-sky-400">{id}</code> was
            found.
          </p>
        </div>
      )}

      {!loading && !error && notice && (
        <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <p className="font-mono text-sm text-slate-400">
                {notice.reference_no}
              </p>
              <h1
                className={`${lusitana.className} mt-1 text-2xl font-bold text-white md:text-3xl`}
              >
                {notice.title}
              </h1>
              <p className="mt-1 text-slate-300">{notice.organization}</p>
            </div>

            <span
              className={clsx(
                "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize",
                notice.status === "open"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : notice.status === "awarded"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-slate-700/60 text-slate-300"
              )}
            >
              {notice.status}
            </span>
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Category
              </dt>
              <dd className="mt-1 text-base text-slate-100">
                {notice.category ?? "Uncategorized"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Estimated Budget
              </dt>
              <dd className={`${lusitana.className} mt-1 text-xl font-bold text-white`}>
                {formatBudget(notice.estimated_budget)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Submission Deadline
              </dt>
              <dd className="mt-1 text-base text-slate-100">
                {notice.submission_deadline}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Published Date
              </dt>
              <dd className="mt-1 text-base text-slate-100">
                {notice.published_date ?? "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Record ID
              </dt>
              <dd className="mt-1 font-mono text-base text-slate-100">
                #{notice.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Created At
              </dt>
              <dd className="mt-1 text-sm text-slate-300">
                {new Date(notice.created_at).toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-slate-800 pt-5">
            <h2 className="text-sm font-semibold text-white">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {notice.description ?? "No description provided for this tender notice."}
            </p>
          </div>
        </article>
      )}
    </main>
  );
}
