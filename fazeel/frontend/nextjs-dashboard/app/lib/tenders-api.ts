// Client/server API helper for fazeel/backend/tender_notices_api.py
import type { TenderNotice, TenderSearchFilters } from "@/app/lib/definitions";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

export async function searchTenders(
  filters: TenderSearchFilters = {}
): Promise<TenderNotice[]> {
  const params = new URLSearchParams();

  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.category?.trim()) params.set("category", filters.category.trim());
  if (filters.organization?.trim())
    params.set("organization", filters.organization.trim());
  if (filters.status_filter?.trim())
    params.set("status_filter", filters.status_filter.trim());
  params.set("limit", String(filters.limit ?? 50));

  const response = await fetch(
    `${API_BASE_URL}/tenders/search?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(`API returned ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as TenderNotice[];
}

export async function fetchTenderById(id: string): Promise<TenderNotice | null> {
  const response = await fetch(`${API_BASE_URL}/tenders/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`API returned ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as TenderNotice;
}

export function formatBudget(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return "Not specified";
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}
