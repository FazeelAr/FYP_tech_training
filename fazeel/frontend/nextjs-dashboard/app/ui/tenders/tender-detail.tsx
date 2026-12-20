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
        className="mb-4 inline-block text-sm font-medium text-blue-600 hover:underline"
      >
        &larr; Back to Tender Notices
      </Link>

      {loading && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading tender notice...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && notFound && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <h1 className={`${lusitana.className} text-2xl font-bold`}>
            Tender Notice Not Found
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            No tender notice with ID <code className="font-mono">{id}</code> was
            found.
          </p>
        </div>
      )}

      {!loading && !error && notice && (
        <article className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
            <div>
              <p className="font-mono text-sm text-gray-500">
                {notice.reference_no}
              </p>
              <h1
                className={`${lusitana.className} mt-1 text-2xl font-bold md:text-3xl`}
              >
                {notice.title}
              </h1>
              <p className="mt-1 text-gray-600">{notice.organization}</p>
            </div>

            <span
              className={clsx(
                "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize",
                {
                  "bg-green-100 text-green-700": notice.status === "open",
                  "bg-amber-100 text-amber-700": notice.status === "awarded",
                  "bg-gray-100 text-gray-600":
                    notice.status !== "open" && notice.status !== "awarded",
                }
              )}
            >
              {notice.status}
            </span>
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Category
              </dt>
              <dd className="mt-1 text-base text-gray-900">
                {notice.category ?? "Uncategorized"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Estimated Budget
              </dt>
              <dd className={`${lusitana.className} mt-1 text-xl font-bold`}>
                {formatBudget(notice.estimated_budget)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Submission Deadline
              </dt>
              <dd className="mt-1 text-base text-gray-900">
                {notice.submission_deadline}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Published Date
              </dt>
              <dd className="mt-1 text-base text-gray-900">
                {notice.published_date ?? "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Record ID
              </dt>
              <dd className="mt-1 font-mono text-base text-gray-900">
                #{notice.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Created At
              </dt>
              <dd className="mt-1 text-sm text-gray-700">
                {new Date(notice.created_at).toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-gray-200 pt-5">
            <h2 className="text-sm font-semibold text-gray-900">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
              {notice.description ?? "No description provided for this tender notice."}
            </p>
          </div>
        </article>
      )}
    </main>
  );
}
