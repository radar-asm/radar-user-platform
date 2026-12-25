"use client";

import type { ScanPagination } from "@/app/types";
import {
  appendScanFilters,
  type FilterSelections,
} from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import { getColumns } from "@/components/(platform)/dashboard/data-table/data-table-columns";
import { parseScanIpGroupsResponse, parseScanResponse } from "@/components/(platform)/dashboard/scannerContracts";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { Badge } from "@/components/ui/badge";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import * as React from "react";

interface IpGroup {
  ip: string;
  subdomainCount: number;
  asn: string | null;
}

interface ChildPageState {
  pagination: ScanPagination;
  error: string | null;
}

interface IpGroupedDataTableProps {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

const PAGE_LIMIT = 50;

function getErrorMessage(value: unknown, fallback: string): string {
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return fallback;
}

function buildQuery(
  scanId: number | string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
  ip?: string,
): string {
  const params = new URLSearchParams({
    scanId: String(scanId),
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (ip) params.set("ip", ip);
  appendScanFilters(params, includeFilters, excludeFilters);
  return params.toString();
}

async function readIpGroups(
  scanId: number | string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
): Promise<{
  ips: IpGroup[];
  pagination: ScanPagination;
}> {
  const query = buildQuery(scanId, page, includeFilters, excludeFilters);
  const response = await fetch(`/api/scan/flat-view?${query}`, {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(body, "Unable to load IP groups."));
  }
  return parseScanIpGroupsResponse(body);
}

async function readIpHosts(
  scanId: number | string,
  ip: string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
) {
  const query = buildQuery(
    scanId,
    page,
    includeFilters,
    excludeFilters,
    ip,
  );
  const response = await fetch(`/api/scan/ip/hosts?${query}`, {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(body, "Unable to load subdomains."));
  }
  return parseScanResponse(body);
}

export function IpGroupedDataTable({
  scanId,
  includeFilters,
  excludeFilters,
}: IpGroupedDataTableProps) {
  const [groups, setGroups] = React.useState<IpGroup[]>([]);
  const [rootPagination, setRootPagination] =
    React.useState<ScanPagination | null>(null);
  const [rootLoading, setRootLoading] = React.useState(true);
  const [rootLoadingMore, setRootLoadingMore] = React.useState(false);
  const [rootError, setRootError] = React.useState<string | null>(null);
  const [expandedIps, setExpandedIps] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [hostsByIp, setHostsByIp] = React.useState<Record<string, HostAsset[]>>(
    {},
  );
  const [childPages, setChildPages] = React.useState<
    Record<string, ChildPageState>
  >({});
  const [loadingIps, setLoadingIps] = React.useState<Set<string>>(
    () => new Set(),
  );
  const loadingIpsRef = React.useRef(new Set<string>());
  const rootRequestIdRef = React.useRef(0);
  const filterKey = JSON.stringify([includeFilters, excludeFilters]);

  const loadRootPage = React.useCallback(
    async (page: number, append: boolean) => {
      const requestId = ++rootRequestIdRef.current;
      if (append) setRootLoadingMore(true);
      else setRootLoading(true);
      setRootError(null);

      try {
        const result = await readIpGroups(
          scanId,
          page,
          includeFilters,
          excludeFilters,
        );
        if (requestId !== rootRequestIdRef.current) return;

        setGroups((current) => {
          if (!append) return result.ips;
          const knownIps = new Set(current.map((group) => group.ip));
          return [
            ...current,
            ...result.ips.filter((group) => !knownIps.has(group.ip)),
          ];
        });
        setRootPagination(result.pagination);
      } catch (error) {
        if (requestId !== rootRequestIdRef.current) return;
        setRootError(
          error instanceof Error ? error.message : "Unable to load IP groups.",
        );
      } finally {
        if (requestId === rootRequestIdRef.current) {
          setRootLoading(false);
          setRootLoadingMore(false);
        }
      }
    },
    [excludeFilters, includeFilters, scanId],
  );

  React.useEffect(() => {
    rootRequestIdRef.current += 1;
    loadingIpsRef.current.clear();
    setGroups([]);
    setRootPagination(null);
    setExpandedIps(new Set());
    setHostsByIp({});
    setChildPages({});
    setLoadingIps(new Set());
    void loadRootPage(1, false);
  }, [filterKey, loadRootPage]);

  const loadChildren = React.useCallback(
    async (ip: string, page: number) => {
      if (loadingIpsRef.current.has(ip)) return;
      loadingIpsRef.current.add(ip);
      setLoadingIps((current) => new Set(current).add(ip));
      setChildPages((current) => ({
        ...current,
        [ip]: { pagination: current[ip]?.pagination ?? {
          page: 1,
          limit: PAGE_LIMIT,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrevious: false,
        }, error: null },
      }));

      try {
        const result = await readIpHosts(
          scanId,
          ip,
          page,
          includeFilters,
          excludeFilters,
        );
        setHostsByIp((current) => {
          const existing = current[ip] ?? [];
          const knownHosts = new Set(existing.map((host) => host.host));
          const nextHosts =
            page === 1
              ? result.hosts
              : [
                  ...existing,
                  ...result.hosts.filter((host) => !knownHosts.has(host.host)),
                ];
          return { ...current, [ip]: nextHosts };
        });
        if (result.pagination) {
          setChildPages((current) => ({
            ...current,
            [ip]: { pagination: result.pagination!, error: null },
          }));
        }
      } catch (error) {
        setChildPages((current) => ({
          ...current,
          [ip]: {
            pagination: current[ip]?.pagination ?? {
              page: 1,
              limit: PAGE_LIMIT,
              total: 0,
              totalPages: 0,
              hasNext: false,
              hasPrevious: false,
            },
            error:
              error instanceof Error
                ? error.message
                : "Unable to load subdomains.",
          },
        }));
      } finally {
        loadingIpsRef.current.delete(ip);
        setLoadingIps((current) => {
          const next = new Set(current);
          next.delete(ip);
          return next;
        });
      }
    },
    [excludeFilters, includeFilters, scanId],
  );

  const toggleIp = React.useCallback(
    (ip: string) => {
      const isExpanded = expandedIps.has(ip);
      setExpandedIps((current) => {
        const next = new Set(current);
        if (next.has(ip)) next.delete(ip);
        else next.add(ip);
        return next;
      });
      if (!isExpanded && !hostsByIp[ip] && !loadingIpsRef.current.has(ip)) {
        void loadChildren(ip, 1);
      }
    },
    [expandedIps, hostsByIp, loadChildren],
  );

  const allHosts = React.useMemo(
    () => Object.values(hostsByIp).flat(),
    [hostsByIp],
  );
  const columns = React.useMemo(() => getColumns(false), []);
  const table = useReactTable({
    data: allHosts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (host) => host.host,
  });
  const rowsByIp = React.useMemo(() => {
    const rows = new Map<string, ReturnType<typeof table.getRowModel>["rows"]>();
    for (const row of table.getRowModel().rows) {
      const ip = typeof row.original.ip === "string" ? row.original.ip : "";
      const current = rows.get(ip) ?? [];
      rows.set(ip, [...current, row]);
    }
    return rows;
  }, [table, allHosts]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {rootPagination
            ? `${String(rootPagination.total)} IP groups · ${String(allHosts.length)} subdomains loaded`
            : "Loading IP groups…"}
        </span>
        {rootPagination ? (
          <span>
            Page {rootPagination.page} of {String(rootPagination.totalPages)}
          </span>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="h-11 px-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {groups.map((group) => {
              const isExpanded = expandedIps.has(group.ip);
              const rows = rowsByIp.get(group.ip) ?? [];
              const childPage = childPages[group.ip];
              const childLoading = loadingIps.has(group.ip);

              return (
                <React.Fragment key={group.ip}>
                  <tr className="border-y border-amber-100 bg-amber-50/70">
                    <td colSpan={columns.length} className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleIp(group.ip)}
                          className="flex min-w-0 items-center gap-2 text-left text-xs font-semibold text-slate-800 hover:text-blue-700"
                        >
                          <span
                            aria-hidden="true"
                            className="w-4 text-center text-amber-700"
                          >
                            {isExpanded ? "−" : "+"}
                          </span>
                          <span className="font-mono">{group.ip}</span>
                        </button>
                        <Badge className="border border-amber-200 bg-white text-[10px] text-amber-800">
                          {group.subdomainCount} subdomains
                        </Badge>
                        {group.asn ? (
                          <span className="text-[10px] text-slate-500">
                            {group.asn}
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                  {isExpanded ? (
                    <>
                      {rows.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b border-slate-100 transition-colors hover:bg-slate-50/80"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td
                              key={cell.id}
                              className="px-4 py-3 text-xs text-slate-700"
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {childLoading && rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="px-10 py-4 text-xs text-slate-400"
                          >
                            Loading subdomains…
                          </td>
                        </tr>
                      ) : null}
                      {childPage?.error ? (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="px-10 py-3 text-xs text-rose-600"
                            role="alert"
                          >
                            {childPage.error}
                          </td>
                        </tr>
                      ) : null}
                      {childPage?.pagination.hasNext ? (
                        <tr>
                          <td colSpan={columns.length} className="px-10 py-3">
                            <button
                              type="button"
                              disabled={childLoading}
                              onClick={() =>
                                void loadChildren(
                                  group.ip,
                                  childPage.pagination.page + 1,
                                )
                              }
                              className="text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50"
                            >
                              {childLoading
                                ? "Loading…"
                                : "Load more subdomains"}
                            </button>
                          </td>
                        </tr>
                      ) : null}
                      {rows.length === 0 && !childLoading && !childPage?.error ? (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="px-10 py-3 text-xs text-slate-400"
                          >
                            No subdomains found for this IP.
                          </td>
                        </tr>
                      ) : null}
                    </>
                  ) : null}
                </React.Fragment>
              );
            })}
            {rootLoading && groups.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-xs text-slate-400"
                >
                  Loading IP groups…
                </td>
              </tr>
            ) : null}
            {!rootLoading && groups.length === 0 && !rootError ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-xs text-slate-400"
                >
                  No IP groups found for this scan.
                </td>
              </tr>
            ) : null}
            {rootError ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-3 text-xs text-rose-600"
                  role="alert"
                >
                  {rootError}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {rootPagination?.hasNext ? (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={rootLoadingMore}
            onClick={() =>
              void loadRootPage(rootPagination.page + 1, true)
            }
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {rootLoadingMore ? "Loading IP groups…" : "Load more IP groups"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
