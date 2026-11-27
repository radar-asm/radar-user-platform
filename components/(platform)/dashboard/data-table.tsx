"use client";
import {
  type UniqueIdentifier,
} from "@dnd-kit/core";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCloudProvider, getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  useReactTable,
  type ColumnDef,
  type GroupingState,
  type Table as TanstackTable,
} from "@tanstack/react-table";
import { VirtualItem, useVirtualizer } from "@tanstack/react-virtual";
import { ChevronDown, Filter, Layers, List, X } from "lucide-react";
import dynamic from "next/dynamic";
import { HostAsset } from "./utils";

import type { ScanFilterOptions, ScanPagination } from '@/app/types';
import { Skeleton } from '@/components/ui/skeleton';

import type { ComponentType } from "react";

interface TableCellViewerProps {
  item: HostAsset;
}

const TableCellViewer = dynamic<TableCellViewerProps>(
  () =>
    import("../drawer/drawer").then(
      (mod) => mod.default as ComponentType<TableCellViewerProps>,
    ),
  {
    ssr: false,
    loading: () => <span className="font-sans text-xs text-blue-600">Loading...</span>,
  },
);

const getColumns = (loading: boolean): ColumnDef<HostAsset>[] => [
  {
    accessorKey: "host",
    header: "Asset Target",
    cell: ({ row }) => {
      // SI LA FILA ES UN NODO GRUPO (IP PADRE)
      if (row.getIsGrouped()) {
        return (
          <div className="flex items-center gap-2 max-w-[500px] truncate">
            <button
              onClick={row.getToggleExpandedHandler()}
              className="flex items-center gap-2 font-sans text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer truncate"
            >
              {row.getIsExpanded() ? (
                <span className="h-4 w-4 text-amber-600" />
              ) : (
                <span className="h-4 w-4 text-amber-600" />
              )}
              <span className="truncate">IP: {row.groupingValue ? String(row.groupingValue) : "Unassigned / No IP"}</span>
            </button>
            <Badge className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 font-sans">
              {row.subRows.length} subdomains
            </Badge>
          </div>
        );
      }

      // SI ES UNA FILA HOJA O SUB-FILA
      const httpIntel = getHttpIntel(row.original);
      const statusCode = httpIntel?.status;
      const asset = row.original as HostAsset;

      return (
        <div className={`flex flex-col gap-1 ${row.depth > 0 ? "pl-6" : "pl-0"}`}>
          <div className="flex flex-row w-full items-center gap-2">
            <TableCellViewer item={asset} />
            {statusCode !== undefined && (
              <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border font-medium ${statusCode === 200
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : statusCode === 429 || statusCode >= 400
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-slate-200 bg-slate-100 text-slate-700"
                }`}>
                {statusCode === 0 ? "0" : statusCode}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    id: "ip",
    accessorFn: (row) => (typeof row.ip === "string" ? row.ip : ""),
    header: "IP Address",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      const asset = row.original as HostAsset;
      const ip = typeof asset.ip === "string" ? asset.ip : "";

      if (loading && !ip.trim()) {
        return <Skeleton className="w-24" />;
      }

      const provider = getCloudProvider(asset);
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className="font-sans text-xs text-slate-700">{ip || "—"}</span>
          {provider && (
            <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-blue-200 bg-blue-50 text-blue-700 w-fit">
              {provider}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "webserver",
    header: "Web Tech / Stack",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      const badges = getWebTechBadges(row.original);
      if (!badges.length) {
        return loading
          ? <Skeleton className="w-28" />
          : <span className="text-slate-400 text-xs">Unidentified</span>;
      }

      return <TechBadgesComponent badges={badges} />
    },
  },
  {
    id: "open_ports",
    accessorFn: (row) => (Array.isArray(row.open_ports) ? row.open_ports : []),
    header: "Open Ports",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      const asset = row.original as HostAsset;
      const ports = Array.isArray(asset.open_ports) ? asset.open_ports : [];

      if (ports.length === 0) {
        return loading
          ? <>
            <span className="animate-pulse bg-slate-200 w-12 h-4 inline-block mx-1"></span>
          </>
          : <span className="text-slate-400 text-xs">—</span>;
      }

      return (
        <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
          {ports.slice(0, 4).map((p) => (
            <Badge key={p.port} className="font-mono text-[10px] border border-slate-200 bg-slate-50 text-slate-700 px-1.5 py-0.5 rounded">
              {p.port}
            </Badge>
          ))}
          {ports.length > 4 && (
            <Badge className="font-mono text-[10px] border border-slate-200 bg-white text-slate-700 px-1.5 py-0.5 rounded">
              +{ports.length - 4} more
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "vulnerabilities",
    header: "CVEs",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;
      const vulnerabilities = row.original.vulnerabilities ?? [];
      const criticalCount = vulnerabilities.filter((item) => item.severity === "CRITICAL").length;
      if (vulnerabilities.length === 0) {
        return <span className="text-slate-400 text-xs">—</span>;
      }
      return (
        <div className="flex flex-col items-start gap-1">
          <Badge variant="outline" className={criticalCount > 0
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-slate-50 text-slate-600"}>
            {vulnerabilities.length} {vulnerabilities.length === 1 ? "CVE" : "CVEs"}
          </Badge>
          {criticalCount > 0 && (
            <span className="text-[10px] font-semibold text-rose-600">
              {criticalCount} critical
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Risk Priority",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      if (loading && row.original.priority == null) {
        return <Skeleton className="w-10" />;
      }

      const priority = Number(row.original.priority);
      const label = priority >= 2 ? "HIGH" : priority === 1 ? "MED" : "LOW";
      const colorClass = priority >= 2 ? "text-rose-600" : priority === 1 ? "text-amber-600" : "text-slate-500";
      return <span className={`font-sans font-bold text-xs ${colorClass}`}>{label}</span>;
    },
  },
];

const TechBadgesComponent = React.memo(function TechBadgesComponent({ badges }: { badges: string[] }) {
  return (
    <div className="flex flex-wrap gap-1 max-w-[220px]">
      {badges.map((tech) => {
        const cleaned = tech
          .replace(/[\/\(\)]/g, ' ')
          .replace(/\b(CentOS|Ubuntu|Debian|RedHat|Linux)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        const cveUrl = `https://nvd.nist.gov/vuln/search?keyword=${encodeURIComponent(cleaned)}&resultType=records`;
        return (
          <Badge
            key={tech}
            className="text-[10px] px-1.5 py-0.5 border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <a
              href={cveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 cursor-pointer"
            >
              {tech}
            </a>
          </Badge>
        );
      })}
    </div>
  );
});

interface DataTableProps {
  data: HostAsset[];
  loading: boolean;
  scanId?: number | string | undefined;
  pagination?: ScanPagination | undefined;
  filterOptions?: ScanFilterOptions | undefined;
  filtersLoading?: boolean | undefined;
}
type ScanFilterName = "asn" | "httpStatus" | "ports" | "webTechStack";
type FilterMode = "include" | "exclude";
type FilterSelections = Record<ScanFilterName, string[]>;

const emptyFilterSelections: FilterSelections = {
  asn: [],
  httpStatus: [],
  ports: [],
  webTechStack: [],
};

const filterNames: ScanFilterName[] = ["asn", "httpStatus", "ports", "webTechStack"];

function appendScanFilters(
  params: URLSearchParams,
  include: FilterSelections,
  exclude: FilterSelections,
) {
  for (const [mode, selections] of [["include", include], ["exclude", exclude]] as const) {
    for (const name of filterNames) {
      if (selections[name].length > 0) {
        params.set(`${mode}.${name}`, selections[name].join(","));
      }
    }
  }
}

function filterValuesMatch(name: ScanFilterName, first: string, second: string) {
  if (name === "asn" || name === "webTechStack") {
    return first.toLocaleLowerCase() === second.toLocaleLowerCase();
  }
  return first === second;
}

function getFilterGroups(options: ScanFilterOptions) {
  return [
    { name: "asn" as const, label: "ASN", options: options.ASN.map((value) => ({ value, label: value })) },
    {
      name: "httpStatus" as const,
      label: "HTTP status",
      options: options.httpStatus.map((value) => ({
        value: String(value),
        label: value === 0 ? "No HTTP response (0)" : `HTTP ${value}`,
      })),
    },
    { name: "ports" as const, label: "Ports", options: options.Ports.map((value) => ({ value: String(value), label: String(value) })) },
    { name: "webTechStack" as const, label: "Web technology", options: options.webTechStack.map((value) => ({ value, label: value })) },
  ];
}

export function DataTable({ data, loading, scanId, pagination: initialPagination, filterOptions, filtersLoading = false }: DataTableProps) {
  const columns = React.useMemo(() => getColumns(loading), [loading]);
  const [pageData, setPageData] = React.useState<HostAsset[] | null>(null);
  const [pageInfo, setPageInfo] = React.useState(initialPagination);
  const [pageLoading, setPageLoading] = React.useState(false);
  const [pageError, setPageError] = React.useState<string | null>(null);
  const [firstLoadedPage, setFirstLoadedPage] = React.useState(initialPagination?.page ?? 1);
  const [lastLoadedPage, setLastLoadedPage] = React.useState(initialPagination?.page ?? 1);
  const pageLoadingRef = React.useRef(false);

  const [includeFilters, setIncludeFilters] = React.useState<FilterSelections>(emptyFilterSelections);
  const [excludeFilters, setExcludeFilters] = React.useState<FilterSelections>(emptyFilterSelections);
  const filterKey = JSON.stringify([includeFilters, excludeFilters]);
  const [settledFilterKey, setSettledFilterKey] = React.useState(filterKey);
  const previousFilterKey = React.useRef(settledFilterKey);

  React.useEffect(() => {
    setPageData(null);
    setPageInfo(initialPagination);
    setPageError(null);
    setFirstLoadedPage(initialPagination?.page ?? 1);
    setLastLoadedPage(initialPagination?.page ?? 1);
    pageLoadingRef.current = false;
  }, [scanId, initialPagination]);

  const visibleData = React.useMemo(() => {
    if (!initialPagination) return data;

    const matchesCurrentFilters = (host: HostAsset) => {
      const intel = getHttpIntel(host);
      const asnValue = typeof host.asn === "string" && host.asn.trim() ? host.asn : null;
      const openPorts = Array.isArray(host.open_ports)
        ? host.open_ports.filter(
          (entry): entry is { port: number } =>
            typeof entry === "object" &&
            entry !== null &&
            "port" in entry &&
            typeof entry.port === "number",
        )
        : [];

      const values: Record<ScanFilterName, string[]> = {
        asn: asnValue ? [asnValue] : [],
        httpStatus: [String(intel?.status ?? 0)],
        ports: openPorts.map(({ port }) => String(port)),
        webTechStack: [host.webserver, intel?.server, intel?.poweredBy].filter(
          (value): value is string => Boolean(value),
        ),
      };

      return filterNames.every((name) => {
        const included = includeFilters[name];
        const excluded = excludeFilters[name];
        const matchesInclude = included.length === 0 || included.some((value) =>
          values[name].some((hostValue) => filterValuesMatch(name, hostValue, value)),
        );
        const matchesExclude = excluded.every((value) =>
          !values[name].some((hostValue) => filterValuesMatch(name, hostValue, value)),
        );
        return matchesInclude && matchesExclude;
      });
    };

    // Keep already-fetched pages, update them with SSE data, and add only
    // streamed hosts that satisfy the active filters.
    const hostsByName = new Map((pageData ?? []).map((host) => [host.host, host]));
    data.forEach((host) => {
      if (!matchesCurrentFilters(host)) {
        hostsByName.delete(host.host);
        return;
      }

      const persistedHost = hostsByName.get(host.host);
      hostsByName.set(
        host.host,
        persistedHost ? { ...persistedHost, ...host } : host,
      );
    });

    return Array.from(hostsByName.values());
  }, [data, excludeFilters, includeFilters, initialPagination, pageData]);

  const loadPage = React.useCallback(async (page: number, direction: "previous" | "next" | "replace") => {
    if (!scanId || !pageInfo || pageLoadingRef.current || page < 1 || page > pageInfo.totalPages) return;

    pageLoadingRef.current = true;
    setPageLoading(true);
    setPageError(null);
    try {
      const params = new URLSearchParams({
        scanId: String(scanId),
        page: String(page),
        limit: String(pageInfo.limit || 50),
      });
      appendScanFilters(params, includeFilters, excludeFilters);
      const response = await fetch(`/api/scan?${params.toString()}`);
      const result = await response.json();
      const payload = result?.data ?? result;

      if (!response.ok) {
        throw new Error(payload?.message || payload?.error || "Unable to load this page.");
      }
      if (!Array.isArray(payload?.hosts)) {
        throw new Error("The server returned an invalid page of hosts.");
      }

      setPageData((currentData) => {
        if (direction === "replace") return payload.hosts;
        const existingData = currentData ?? data;
        const existingHosts = new Set(existingData.map((host) => host.host));
        const newHosts = payload.hosts.filter((host: HostAsset) => !existingHosts.has(host.host));
        return direction === "previous"
          ? [...newHosts, ...existingData]
          : [...existingData, ...newHosts];
      });
      if (direction === "replace") {
        setFirstLoadedPage(page);
        setLastLoadedPage(page);
      } else if (direction === "previous") {
        setFirstLoadedPage(page);
      } else {
        setLastLoadedPage(page);
      }
      setPageInfo(payload.pagination ?? {
        ...pageInfo,
        page,
        hasPrevious: page > 1,
        hasNext: page < pageInfo.totalPages,
      });
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load this page.");
    } finally {
      pageLoadingRef.current = false;
      setPageLoading(false);
    }
  }, [data, excludeFilters, includeFilters, pageInfo, scanId]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setSettledFilterKey(filterKey), 350);
    return () => window.clearTimeout(timer);
  }, [filterKey]);

  React.useEffect(() => {
    if (previousFilterKey.current === settledFilterKey || !scanId || !pageInfo || pageLoadingRef.current) return;
    previousFilterKey.current = settledFilterKey;
    void loadPage(1, "replace");
  }, [settledFilterKey, pageLoading, scanId, pageInfo, loadPage]);

  // Estado de Agrupamiento por IP
  const [grouping, setGrouping] = React.useState<GroupingState>([]);

  const filteredData = React.useMemo(() => {
    if (initialPagination) return visibleData;

    return visibleData.filter((host) => {
      const intel = Array.isArray(host.http_intel) ? host.http_intel[0] : host.http_intel;
      const asnValue = typeof host.asn === "string" && host.asn.trim() ? host.asn : null;
      const openPorts = Array.isArray(host.open_ports)
        ? host.open_ports.filter(
          (entry): entry is { port: number } =>
            typeof entry === "object" &&
            entry !== null &&
            "port" in entry &&
            typeof entry.port === "number",
        )
        : [];
      const values: Record<ScanFilterName, string[]> = {
        asn: asnValue ? [asnValue] : [],
        httpStatus: [String(intel?.status ?? 0)],
        ports: openPorts.map(({ port }) => String(port)),
        webTechStack: [host.webserver, intel?.server, intel?.poweredBy].filter(
          (value): value is string => Boolean(value),
        ),
      };

      return filterNames.every((name) => {
        const included = includeFilters[name];
        const excluded = excludeFilters[name];
        const matchesInclude = included.length === 0 || included.some((value) =>
          values[name].some((hostValue) => filterValuesMatch(name, hostValue, value)),
        );
        const matchesExclude = excluded.every((value) =>
          !values[name].some((hostValue) => filterValuesMatch(name, hostValue, value)),
        );
        return matchesInclude && matchesExclude;
      });
    });
  }, [excludeFilters, includeFilters, initialPagination, visibleData]);
  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () =>
      filteredData?.map((item): UniqueIdentifier =>
        typeof item.host === "string" ? item.host : String(item.host),
      ) || [],
    [filteredData],
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      grouping,
    },
    onGroupingChange: setGrouping,
    autoResetExpanded: false,
    autoResetPageIndex: false,
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => (typeof row.host === "string" ? row.host : String(row.host)),
  });

  const toggleIpGrouping = () => {
    setGrouping((prev) => (prev.includes("ip") ? [] : ["ip"]));
  };

  const toggleFilterValue = (mode: FilterMode, name: ScanFilterName, value: string) => {
    const activeSetter = mode === "include" ? setIncludeFilters : setExcludeFilters;
    const otherSetter = mode === "include" ? setExcludeFilters : setIncludeFilters;
    const otherSelection = mode === "include" ? excludeFilters : includeFilters;

    activeSetter((current) => {
      const selected = current[name].includes(value);
      return {
        ...current,
        [name]: selected ? current[name].filter((item) => item !== value) : [...current[name], value],
      };
    });

    if (!otherSelection[name].includes(value)) return;
    otherSetter((current) => ({
      ...current,
      [name]: current[name].filter((item) => item !== value),
    }));
  };

  const clearAllFilters = () => {
    setIncludeFilters(emptyFilterSelections);
    setExcludeFilters(emptyFilterSelections);
  };

  const hasActiveFilters = Object.values(includeFilters).some((values) => values.length > 0)
    || Object.values(excludeFilters).some((values) => values.length > 0);

  return (
    <div className="w-full flex flex-col gap-4 font-sans">
      <TopActionBar
        filterOptions={filterOptions}
        includeFilters={includeFilters}
        excludeFilters={excludeFilters}
        toggleFilterValue={toggleFilterValue}
        filtersDisabled={filtersLoading || loading || !filterOptions}
        toggleIpGrouping={toggleIpGrouping}
        grouping={grouping}
        hasActiveFilters={hasActiveFilters}
        clearAllFilters={clearAllFilters}
        filteredData={filteredData}
        data={visibleData}
        totalCount={pageInfo?.total ?? visibleData.length}
        pageInfo={pageInfo}
        loading={loading}
        table={table}
      />

      <VirtualizedTables
        table={table}
        loading={loading}
        dataIds={dataIds}
        columns={columns}
        pageInfo={pageInfo || undefined}
        pageLoading={pageLoading}
        pageError={pageError}
        canLoadPrevious={firstLoadedPage > 1}
        canLoadNext={Boolean(pageInfo && lastLoadedPage < pageInfo.totalPages)}
        firstLoadedPage={firstLoadedPage}
        lastLoadedPage={lastLoadedPage}
        onPageChange={loadPage}
      />
    </div>
  );
}

interface TopActionBarProps {
  filterOptions?: ScanFilterOptions | undefined; // <-- Agregado | undefined
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
  toggleFilterValue: (mode: FilterMode, name: ScanFilterName, value: string) => void;
  filtersDisabled: boolean;
  toggleIpGrouping: () => void;
  grouping: GroupingState;
  hasActiveFilters: boolean;
  clearAllFilters: () => void;
  filteredData: HostAsset[];
  data: HostAsset[];
  totalCount: number;
  pageInfo?: ScanPagination | undefined; // <-- Agregado | undefined
  loading: boolean;
  table: TanstackTable<HostAsset>;
}
function TopActionBar({
  filterOptions,
  includeFilters,
  excludeFilters,
  toggleFilterValue,
  filtersDisabled,
  toggleIpGrouping,
  grouping,
  hasActiveFilters,
  clearAllFilters,
  filteredData,
  data,
  totalCount,
  pageInfo,
  loading,
  table
}: TopActionBarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 py-2">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {filterOptions && ([("include"), ("exclude")] as const).map((mode) => (
            <FilterDropdown
              key={mode}
              mode={mode}
              options={getFilterGroups(filterOptions)}
              selection={mode === "include" ? includeFilters : excludeFilters}
              otherSelection={mode === "include" ? excludeFilters : includeFilters}
              disabled={filtersDisabled}
              onToggle={(name, value) => toggleFilterValue(mode, name, value)}
            />
          ))}

          <button
            onClick={toggleIpGrouping}
            className={`h-9 w-full md:w-auto px-3 text-xs flex items-center rounded-xl justify-center gap-1.5 border font-medium cursor-pointer transition-all ${grouping.includes("ip")
              ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
          >
            {grouping.includes("ip") ? <Layers className="h-3.5 w-3.5 shrink-0" /> : <List className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{grouping.includes("ip") ? "Grouped by IP" : "Flat View"}</span>
          </button>

          {hasActiveFilters ? (
            <button
              onClick={clearAllFilters}
              className="h-9 w-full md:w-auto px-3 text-xs flex items-center justify-center gap-1.5 text-slate-600 border border-dashed border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5 shrink-0" />
              <span>Reset Filters</span>
            </button>
          ) : (
            <div className="hidden md:block" />
          )}
        </div>

        <div className="text-xs text-slate-500 font-sans ml-auto w-full md:w-auto text-right">
          Showing {filteredData.length} of {data.length}{pageInfo ? " on this page" : " targets"}
          {pageInfo ? ` · ${totalCount} total` : ""}
        </div>
      </div>

      {loading && table.getRowModel().rows.length === 0 && (
        <div className="relative h-[2px] w-full bg-slate-200 overflow-hidden rounded">
          <div className="h-full bg-blue-600 animate-[scan_1.5s_ease-in-out_infinite]" />
        </div>
      )}
    </>
  );
}

function FilterDropdown({ mode, options, selection, otherSelection, disabled, onToggle }: {
  mode: FilterMode;
  options: ReturnType<typeof getFilterGroups>;
  selection: FilterSelections;
  otherSelection: FilterSelections;
  disabled: boolean;
  onToggle: (name: ScanFilterName, value: string) => void;
}) {
  const selectedCount = Object.values(selection).reduce((count, values) => count + values.length, 0);
  const title = mode === "include" ? "Include" : "Exclude";

  return (
    <details className="group relative">
      <summary
        aria-label={`${title} filters`}
        className={`flex h-9 min-w-32 list-none items-center gap-2 border px-3 text-xs cursor-pointer rounded-xl font-medium transition-all [&::-webkit-details-marker]:hidden ${mode === "include"
          ? "border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100/60"
          : "border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-100/60"
          } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        onClick={(event) => { if (disabled) event.preventDefault(); }}
      >
        <Filter className="h-3.5 w-3.5" />
        <span>{title}{selectedCount ? ` (${selectedCount})` : ""}</span>
        <ChevronDown className="ml-auto h-3.5 w-3.5 text-slate-400 group-open:rotate-180 transition-transform" />
      </summary>
      <div className="absolute left-0 top-full z-50 mt-1 max-h-[min(70vh,420px)] w-72 overflow-y-auto border border-slate-200 bg-white p-3 shadow-xl rounded-2xl">
        {options.map((group) => (
          <fieldset key={group.name} className="mb-3 last:mb-0">
            <legend className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{group.label}</legend>
            {group.options.length ? group.options.map((option) => {
              const checked = selection[group.name].includes(option.value);
              const selectedOpposite = otherSelection[group.name].some((value) => filterValuesMatch(group.name, value, option.value));
              return (
                <label key={option.value} className={`flex min-h-8 items-center gap-2 px-2 rounded-lg text-xs transition-colors ${selectedOpposite ? "cursor-not-allowed text-slate-300" : "cursor-pointer text-slate-700 hover:bg-slate-100"}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled || selectedOpposite}
                    onChange={() => onToggle(group.name, option.value)}
                    className="accent-blue-600 rounded"
                  />
                  <span className="truncate">{option.label}</span>
                  {selectedOpposite && <span className="ml-auto text-[10px] text-slate-400">in {mode === "include" ? "exclude" : "include"}</span>}
                </label>
              );
            }) : <p className="px-2 text-xs text-slate-400 py-1">No options available</p>}
          </fieldset>
        ))}
      </div>
    </details>
  );
}

function VirtualizedTables({
  table,
  loading,
  dataIds,
  columns,
  pageInfo,
  pageLoading,
  pageError,
  canLoadPrevious,
  canLoadNext,
  firstLoadedPage,
  lastLoadedPage,
  onPageChange }: {
    table: TanstackTable<HostAsset>;
    loading: boolean;
    dataIds: UniqueIdentifier[];
    columns: ColumnDef<HostAsset>[];
    pageInfo: ScanPagination | undefined;
    pageLoading: boolean;
    pageError: string | null;
    canLoadPrevious: boolean;
    canLoadNext: boolean;
    firstLoadedPage: number;
    lastLoadedPage: number;
    onPageChange: (page: number, direction: "previous" | "next") => void;
  }) {
  const scrollElement = React.useRef<HTMLDivElement>(null);
  const pendingScrollHeight = React.useRef<number | null>(null);
  const rows = table.getRowModel().rows;
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElement.current,
    getItemKey: (index) => rows[index]?.id ?? index,
    estimateSize: () => 76,
    overscan: 5,
  });
  const virtualRows: VirtualItem[] = virtualizer.getVirtualItems();
  const topPadding = virtualRows.length ? virtualRows[0] && virtualRows[0].start : 0;
  const lastRow = virtualRows[virtualRows.length - 1];
  const bottomPadding = lastRow ? virtualizer.getTotalSize() - lastRow.end : 0;

  React.useLayoutEffect(() => {
    const element = scrollElement.current;
    if (element && pendingScrollHeight.current !== null) {
      element.scrollTop += element.scrollHeight - pendingScrollHeight.current;
      pendingScrollHeight.current = null;
    }
  }, [rows.length]);

  const handleScroll = () => {
    const element = scrollElement.current;
    if (!element || pageLoading || !pageInfo) return;

    if (canLoadPrevious && element.scrollTop <= 120) {
      pendingScrollHeight.current = element.scrollHeight;
      onPageChange(firstLoadedPage - 1, "previous");
      return;
    }

    if (canLoadNext && element.scrollHeight - element.scrollTop - element.clientHeight <= 160) {
      onPageChange(lastLoadedPage + 1, "next");
    }
  };

  return (
    <div>
      <div ref={scrollElement} onScroll={handleScroll} className="h-[min(70vh,640px)]
       min-h-[300px] overflow-auto border border-slate-200/80 rounded-2xl bg-white shadow-sm">
        <table className="w-full caption-bottom text-sm border-collapse">
          <TableHeader className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm border-b border-slate-200/80">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-slate-200/80 hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-slate-500 font-semibold uppercase text-[11px] tracking-wider h-11 px-4">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-4 px-4">
                  <div className="flex gap-6 items-center">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </TableCell>
              </TableRow>
            )}
            {rows.length > 0 ? (
              <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                <TableRow aria-hidden="true">
                  <TableCell colSpan={columns.length} style={{ height: topPadding, padding: 0 }} />
                </TableRow>
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  if (!row) return null;

                  return (
                    <TableRow
                      key={row.id}
                      ref={virtualizer.measureElement}
                      data-index={virtualRow.index}
                      className="hover:bg-slate-50/80 transition-colors border-b border-slate-100"
                      data-streaming={loading}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3 px-4 text-slate-700 text-xs">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
                {bottomPadding > 0 && (
                  <TableRow aria-hidden="true">
                    <TableCell colSpan={columns.length} style={{ height: bottomPadding, padding: 0 }} />
                  </TableRow>
                )}
              </SortableContext>
            ) : !loading && (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-slate-400 text-xs">
                  No active targets match the applied criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </table>
      </div>
      {pageError && <p role="alert" className="mt-2 text-xs text-rose-600">{pageError}</p>}
      {pageLoading && <p role="status" className="mt-2 text-center text-xs text-slate-400">Loading more targets...</p>}
    </div>
  );
}