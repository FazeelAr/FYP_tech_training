"use client";

import clsx from "clsx";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { TenderNotice, TenderSearchFilters } from "@/app/lib/definitions";
import { formatBudget, searchTenders } from "@/app/lib/tenders-api";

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
    } catch {
      setError("Unable to load tender notices right now. Please try again.");
      setNotices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    searchTenders({})
      .then((data) => {
        if (!active) return;
        setError(null);
        setNotices(data);
      })
      .catch(() => {
        if (!active) return;
        setError("Unable to load tender notices right now. Please try again.");
        setNotices([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-lg border border-neutral-800 bg-[#161920] p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="sm:col-span-2 lg:col-span-2">
          <label
            htmlFor="tender-q"
            className="mb-1 block text-xs font-medium text-neutral-400"
          >
            Search
          </label>
          <input
            id="tender-q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, description, or reference number"
            className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-category"
            className="mb-1 block text-xs font-medium text-neutral-400"
          >
            Category
          </label>
          <input
            id="tender-category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="IT, Works"
            className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-org"
            className="mb-1 block text-xs font-medium text-neutral-400"
          >
            Organization
          </label>
          <input
            id="tender-org"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Organization name"
            className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="tender-status"
            className="mb-1 block text-xs font-medium text-neutral-400"
          >
            Status
          </label>
          <select
            id="tender-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="awarded">Awarded</option>
          </select>
        </div>

        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-5">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-neutral-700 bg-transparent px-4 py-2 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
          Loading tender notices...
        </div>
      )}

      {!loading && !error && notices.length === 0 && (
        <div className="rounded-lg border border-neutral-800 bg-[#161920] p-6 text-sm text-neutral-400">
          <p>No tender notices matched your current filters.</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-3 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Clear filters
          </button>
        </div>
      )}

      {!loading && !error && notices.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-neutral-400">
            Showing {notices.length} {notices.length === 1 ? "notice" : "notices"}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {notices.map((notice) => (
              <Link
                key={notice.id}
                href={`/dashboard/tenders/${notice.id}`}
                className="flex flex-col justify-between rounded-lg border border-neutral-800 bg-[#161920] p-5 transition-colors duration-150 hover:border-neutral-700 hover:bg-neutral-800/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-xs text-neutral-400">
                      {notice.reference_no}
                    </span>
                    <span
                      className={clsx(
                        "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize",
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

                  <h2 className="mt-2 text-base font-semibold text-neutral-100">
                    {notice.title}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    {notice.organization}
                  </p>
                  {notice.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                      {notice.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-800 pt-3 text-xs text-neutral-400">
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
