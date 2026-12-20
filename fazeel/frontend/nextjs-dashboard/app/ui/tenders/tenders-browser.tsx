"use client";

import clsx from "clsx";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { TenderNotice, TenderSearchFilters } from "@/app/lib/definitions";
import {
  API_BASE_URL,
  formatBudget,
  searchTenders,
} from "@/app/lib/tenders-api";

export default function TendersBrowser() {
  const [notices, setNotices] = useState<TenderNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [organization, setOrganization] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadNotices = useCallback(async (filters: TenderSearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchTenders(filters);
      setNotices(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch notices";
      setError(
        `Could not connect to FastAPI backend at ${API_BASE_URL}. (${message})`
      );
      setNotices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotices({});
  }, [loadNotices]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadNotices({
      q: query,
      category,
      organization,
      status_filter: statusFilter,
    });
  }

  function handleReset() {
    setQuery("");
    setCategory("");
    setOrganization("");
    setStatusFilter("");
    void loadNotices({});
  }

  return (
    <div className="space-y-6">
      {/* Filter Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="sm:col-span-2 lg:col-span-2">
          <label
            htmlFor="tender-q"
            className="mb-1 block text-xs font-medium text-gray-600"
          >
            Search
          </label>
          <input
            id="tender-q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, description, reference no..."
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-category"
            className="mb-1 block text-xs font-medium text-gray-600"
          >
            Category
          </label>
          <input
            id="tender-category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. IT, Works"
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-org"
            className="mb-1 block text-xs font-medium text-gray-600"
          >
            Organization
          </label>
          <input
            id="tender-org"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="e.g. Ministry..."
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-status"
            className="mb-1 block text-xs font-medium text-gray-600"
          >
            Status
          </label>
          <select
            id="tender-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="awarded">Awarded</option>
          </select>
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            Apply Filters
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Error State */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-medium">{error}</p>
          <p className="mt-1 text-red-600">
            Start the backend with:{" "}
            <code className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-xs">
              .\.venv\Scripts\uvicorn fazeel.backend.tender_notices_api:app --reload
            </code>
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading tender notices from FastAPI...
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && notices.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No tender notices matched your filters.
        </div>
      )}

      {/* Results List */}
      {!loading && !error && notices.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            Showing {notices.length} {notices.length === 1 ? "notice" : "notices"}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {notices.map((notice) => (
              <Link
                key={notice.id}
                href={`/dashboard/tenders/${notice.id}`}
                className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-sky-50/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs text-gray-500">
                      {notice.reference_no}
                    </span>
                    <span
                      className={clsx(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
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

                  <h2 className="mt-2 font-semibold text-gray-900">
                    {notice.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    {notice.organization}
                  </p>
                  {notice.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {notice.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span>{notice.category ?? "Uncategorized"}</span>
                  <span>Budget: {formatBudget(notice.estimated_budget)}</span>
                  <span>Deadline: {notice.submission_deadline}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
