"use client";

import clsx from "clsx";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { TenderNotice } from "@/app/lib/definitions";
import { fetchTenderById, formatBudget } from "@/app/lib/tenders-api";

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

    fetchTenderById(id)
      .then((data) => {
        if (!active) return;
        setError(null);
        if (!data) {
          setNotice(null);
          setNotFound(true);
        } else {
          setNotFound(false);
          setNotice(data);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotice(null);
        setNotFound(false);
        setError("Unable to load this tender notice right now. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="space-y-6">
      <Link
        href="/dashboard/tenders"
        className="inline-block text-sm font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
      >
        Back to tender notices
      </Link>

      {loading && (
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
          Loading tender notice...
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
            Tender notice not found
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            The requested tender notice could not be found.
          </p>
        </div>
      )}

      {!loading && !error && notice && (
        <article className="rounded-lg border border-neutral-800 bg-[#161920] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-800 pb-4">
            <div className="min-w-0">
              <p className="font-mono text-sm text-neutral-400">
                {notice.reference_no}
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
                {notice.title}
              </h1>
              <p className="mt-1 text-sm text-neutral-300">{notice.organization}</p>
            </div>

            <span
              className={clsx(
                "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium capitalize",
                notice.status === "open"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : notice.status === "awarded"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-neutral-700/60 text-neutral-300"
              )}
            >
              {notice.status}
            </span>
          </div>

          <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-neutral-400">Category</dt>
              <dd className="mt-1 text-sm text-neutral-100">
                {notice.category ?? "Uncategorized"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-400">
                Estimated budget
              </dt>
              <dd className="mt-1 text-lg font-semibold text-neutral-100">
                {formatBudget(notice.estimated_budget)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-400">
                Submission deadline
              </dt>
              <dd className="mt-1 text-sm text-neutral-100">
                {notice.submission_deadline}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-400">
                Published date
              </dt>
              <dd className="mt-1 text-sm text-neutral-100">
                {notice.published_date ?? "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-400">Record ID</dt>
              <dd className="mt-1 font-mono text-sm text-neutral-100">
                #{notice.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-400">Created at</dt>
              <dd className="mt-1 text-sm text-neutral-300">
                {new Date(notice.created_at).toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-neutral-800 pt-5">
            <h2 className="text-sm font-semibold text-neutral-100">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-300">
              {notice.description ?? "No description provided for this tender notice."}
            </p>
          </div>
        </article>
      )}
    </main>
  );
}
