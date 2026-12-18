import type { DeltaHistoryQuery } from "@/lib/delta/contracts";

export type DeltaHistorySelection =
  | { period: "week" }
  | { period: "last_scan" }
  | { period: "month"; month: string }
  | { period: "year"; year: string };

export function buildDeltaHistoryHref(
  currentSearch: string,
  selection: DeltaHistorySelection,
): string {
  const params = new URLSearchParams(currentSearch);
  params.set("period", selection.period);
  params.delete("month");
  params.delete("year");
  params.delete("targetId");

  if (selection.period === "month") {
    params.set("month", selection.month);
  }
  if (selection.period === "year") {
    params.set("year", selection.year);
  }

  return `?${params.toString()}`;
}

export function buildDeltaHistorySearchParams(
  query: DeltaHistoryQuery,
  scope: Record<string, string>,
): URLSearchParams {
  const params = new URLSearchParams({ ...scope, period: query.period });
  if (query.period === "month") params.set("month", query.month);
  if (query.period === "year") params.set("year", query.year);
  return params;
}
