"use client";
import * as React from "react";
import {
  type UniqueIdentifier,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  flexRender,
  getCoreRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  useReactTable,
  type ColumnDef,
  type GroupingState,
  type Table as TanstackTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { X, Layers, List, Filter, ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HostAsset } from "./utils";
import { getCloudProvider, getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';
import { Skeleton } from '../ui/skeleton';
import type { ScanFilterOptions, ScanPagination } from '@/app/types';

const TableCellViewer = dynamic(() => import("../drawer/drawer"), {
  ssr: false,
  loading: () => <span className="font-mono text-xs text-sky-400">Loading...</span>,
});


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
              className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer truncate"            >
              {row.getIsExpanded() ? (
                <span className="h-4 w-4 text-amber-400" />
              ) : (
                <span className="h-4 w-4 text-amber-400" />
              )}
              <span className="truncate">IP: {row.groupingValue ? String(row.groupingValue) : "Unassigned / No IP"}</span>
            </button>
            <Badge className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              {row.subRows.length} subdomains
            </Badge>
          </div>
        );
      }

      // SI ES UNA FILA HOJA O SUB-FILA
      const httpIntel = getHttpIntel(row.original);
      const statusCode = httpIntel?.status;

      return (
        <div className={`flex flex-col gap-1 ${row.depth > 0 ? "pl-6" : "pl-0"}`}>
          <div className="flex flex-row w-full items-center gap-2">
            <TableCellViewer item={row.original} />
            {statusCode &&
              <span className=" font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-400 ">
                {statusCode}
              </span>
            }
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "ip",
    header: "IP Address",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      if (loading && !row.original.ip?.trim()) {
        return <Skeleton className="w-24" />;
      }

      const provider = getCloudProvider(row.original);
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className="font-mono text-xs text-zinc-300">{row.original.ip || "—"}</span>
          {provider && (
            <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-sky-500/20 bg-sky-500/10 text-sky-300 w-fit">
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
          : <span className="text-zinc-500 text-xs">Unknown stack</span>;
      }

      return <TechBadgesComponent badges={badges} />
    },
  },
  {
    accessorKey: "open_ports",
    header: "Open Ports",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;
      const ports = row.original.open_ports || [];
      if (ports.length === 0) {
        return loading
          ? <>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
          </>
          : <span className="text-zinc-600 text-xs ">—</span>;
      }
      return (
        <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
          {ports.slice(0, 4).map((p) => (

            <Badge key={p.port} className="font-mono text-[10px] border border-zinc-800 bg-zinc-900 text-zinc-300 px-1.5 py-0.5 rounded">
              {p.port}
            </Badge>

          ))}
          {ports.length > 4 && <Badge className="font-mono text-[10px] border border-zinc-800 bg-black border-yellow-500  text-zinc-300 px-1.5 py-0.5 rounded">
            From  {ports.length}
          </Badge>}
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
      const colorClass = priority >= 2 ? "text-red-400" : priority === 1 ? "text-amber-300" : "text-zinc-500";
      return <span className={`font-mono font-bold text-xs ${colorClass}`}>{label}</span>;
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
            className="text-[10px] px-1.5 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-300 "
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
  scanId?: number | string;
  pagination?: ScanPagination;
  filterOptions?: ScanFilterOptions;
  filtersLoading?: boolean;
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

  const visibleData = initialPagination ? pageData ?? data : data;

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
      const values: Record<ScanFilterName, string[]> = {
        asn: host.asn ? [host.asn] : [],
        httpStatus: [String(intel?.status ?? 0)],
        ports: host.open_ports.map(({ port }) => String(port)),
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
    () => filteredData?.map(({ host }) => host) || [],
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
    getRowId: (row) => row.host,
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
    <div className="w-full flex flex-col gap-4">
      {/* BARRA SUPERIOR: BÚSQUEDA + FILTROS + GROUPING TOGGLE + COUNTER */}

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
        table={table} />


      {/* TABLA PRINCIPAL */}
      <VirtualizedTables
        table={table}
        loading={loading}
        dataIds={dataIds}
        columns={columns}
        pageInfo={pageInfo}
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
  filterOptions?: ScanFilterOptions;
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
  pageInfo?: ScanPagination;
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

          {/* Toggle View: Flat View vs Grouped By IP */}
          <button
            onClick={toggleIpGrouping}
            className={`h-9 w-full md:w-auto px-2.5 text-xs flex items-center justify-center gap-1 border rounded-none cursor-pointer truncate ${grouping.includes("ip")
              ? "bg-amber-500/10 border-amber-500/30 text-amber-400 font-medium"
              : "bg-zinc-950 border-zinc-800 text-zinc-400"
              }`}
          >
            {grouping.includes("ip") ? <Layers className="h-3.5 w-3.5 shrink-0" /> : <List className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{grouping.includes("ip") ? "Grouped" : "Flat View"}</span>
          </button>

          {/* Reset Button */}
          {hasActiveFilters ? (
            <button
              onClick={clearAllFilters}
              className="h-9 w-full md:w-auto px-2 text-xs flex items-center justify-center gap-1 text-zinc-400 border border-dashed border-zinc-800 rounded-none cursor-pointer"
            >
              <X className="h-3 w-3 shrink-0" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="hidden md:block" />
          )}

        </div>
      </div>
      {/* Items Counter */}
      <div className="text-xs text-zinc-500 font-mono ml-auto w-full md:w-auto text-right">
        Showing {filteredData.length} of {data.length}{pageInfo ? " on this page" : " targets"}
        {pageInfo ? ` · ${totalCount} total` : ""}
      </div>
      {loading && table.getRowModel().rows.length === 0 && (
        <div className="relative h-[2px] w-full bg-zinc-800 overflow-hidden rounded">
          <div className="h-full bg-[#deff9a] animate-[scan_1.5s_ease-in-out_infinite]" />
        </div>
      )}
    </>
  )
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
        className={`flex h-9 min-w-32 list-none items-center gap-2 border px-3 text-xs cursor-pointer [&::-webkit-details-marker]:hidden ${mode === "include" ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300" : "border-rose-500/30 bg-rose-500/5 text-rose-300"} ${disabled ? "cursor-not-allowed opacity-50" : "hover:bg-zinc-900"}`}
        onClick={(event) => { if (disabled) event.preventDefault(); }}
      >
        <Filter className="h-3.5 w-3.5" />
        <span>{title}{selectedCount ? ` (${selectedCount})` : ""}</span>
        <ChevronDown className="ml-auto h-3.5 w-3.5" />
      </summary>
      <div className="absolute left-0 top-full z-50 mt-1 max-h-[min(70vh,420px)] w-72 overflow-y-auto border border-zinc-700 bg-zinc-950 p-3 shadow-xl">
        {options.map((group) => (
          <fieldset key={group.name} className="mb-3 last:mb-0">
            <legend className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">{group.label}</legend>
            {group.options.length ? group.options.map((option) => {
              const checked = selection[group.name].includes(option.value);
              const selectedOpposite = otherSelection[group.name].some((value) => filterValuesMatch(group.name, value, option.value));
              return (
                <label key={option.value} className={`flex min-h-8 items-center gap-2 px-1 text-xs ${selectedOpposite ? "cursor-not-allowed text-zinc-600" : "cursor-pointer text-zinc-300 hover:bg-zinc-900"}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled || selectedOpposite}
                    onChange={() => onToggle(group.name, option.value)}
                    className="accent-emerald-400"
                  />
                  <span className="truncate">{option.label}</span>
                  {selectedOpposite && <span className="ml-auto text-[10px]">in {mode === "include" ? "exclude" : "include"}</span>}
                </label>
              );
            }) : <p className="px-1 text-xs text-zinc-600">No options available</p>}
          </fieldset>
        ))}
      </div>
    </details>
  );
}

function VirtualizedTables({ table, loading, dataIds, columns, pageInfo, pageLoading, pageError, canLoadPrevious, canLoadNext, firstLoadedPage, lastLoadedPage, onPageChange }: {
  table: TanstackTable<HostAsset>;
  loading: boolean;
  dataIds: UniqueIdentifier[];
  columns: ColumnDef<HostAsset>[];
  pageInfo?: ScanPagination;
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
  const virtualRows = virtualizer.getVirtualItems();
  const topPadding = virtualRows.length ? virtualRows[0].start : 0;
  const bottomPadding = virtualRows.length
    ? virtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end
    : 0;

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
      <div ref={scrollElement} onScroll={handleScroll} className="h-[min(70vh,640px)] min-h-[300px] overflow-auto border border-zinc-800">
        <table className="w-full caption-bottom text-sm">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-zinc-800">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="sticky top-0 z-10 bg-zinc-950 text-zinc-400 font-medium h-10 px-4">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="border-zinc-800">
            {loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-2.5 px-4">
                  <TableRow className="flex gap-6">
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-35" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-50" />
                    </TableCell>
                    <TableCell>
                      <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
                      <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
                      <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
                      <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                  </TableRow>
                </TableCell>
              </TableRow>
            )}
            {rows.length > 0 ? (
              <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                {topPadding > 0 && (
                  <TableRow aria-hidden="true">
                    <TableCell colSpan={columns.length} style={{ height: topPadding, padding: 0 }} />
                  </TableRow>
                )}
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  return (
                    <TableRow key={row.id} ref={virtualizer.measureElement} data-index={virtualRow.index} className="font-semibold" data-streaming={loading}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-2.5 px-4">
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
                <TableCell colSpan={columns.length} className="h-24 text-center text-zinc-500">
                  No active targets match the applied criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </table>
      </div>
      {pageError && <p role="alert" className="mt-2 text-sm text-red-400">{pageError}</p>}
      {pageLoading && <p role="status" className="mt-2 text-center text-xs text-zinc-500">Loading more targets...</p>}
    </div>
  );
}