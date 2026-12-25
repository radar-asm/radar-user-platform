import type { ScanPagination } from "@/app/types";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { Badge } from "@/components/ui/badge";
import {
  flexRender,
  type HeaderGroup,
  type Row,
} from "@tanstack/react-table";
import type { ChildPageState, IpGroup } from "./ip-grouped-data-api";

function IpGroupHeader({
  group,
  expanded,
  columnCount,
  onToggle,
}: {
  group: IpGroup;
  expanded: boolean;
  columnCount: number;
  onToggle: () => void;
}) {
  return (
    <tr className="border-y border-amber-100 bg-amber-50/70">
      <td colSpan={columnCount} className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
            className="flex min-w-0 items-center gap-2 text-left text-xs font-semibold text-slate-800 hover:text-blue-700"
          >
            <span aria-hidden="true" className="w-4 text-center text-amber-700">
              {expanded ? "−" : "+"}
            </span>
            <span className="font-mono">{group.ip}</span>
          </button>
          <Badge className="border border-amber-200 bg-white text-[10px] text-amber-800">
            {group.subdomainCount} subdomains
          </Badge>
          {group.asn ? (
            <span className="text-[10px] text-slate-500">{group.asn}</span>
          ) : null}
        </div>
      </td>
    </tr>
  );
}

function HostTableRow({ row }: { row: Row<HostAsset> }) {
  return (
    <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/80">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className="px-4 py-3 text-xs text-slate-700">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      ))}
    </tr>
  );
}

function ChildLoadingRow({
  loading,
  hasRows,
  columnCount,
}: {
  loading: boolean;
  hasRows: boolean;
  columnCount: number;
}) {
  if (!loading || hasRows) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-4 text-xs text-slate-400">
        Loading subdomains…
      </td>
    </tr>
  );
}

function ChildErrorRow({
  error,
  columnCount,
}: {
  error: string | null;
  columnCount: number;
}) {
  if (!error) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3 text-xs text-rose-600" role="alert">
        {error}
      </td>
    </tr>
  );
}

function ChildLoadMoreRow({
  ip,
  childPage,
  loading,
  columnCount,
  onLoadMore,
}: {
  ip: string;
  childPage: ChildPageState | undefined;
  loading: boolean;
  columnCount: number;
  onLoadMore: (ip: string, page: number) => void;
}) {
  if (!childPage?.pagination.hasNext) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            onLoadMore(ip, childPage.pagination.page + 1);
          }}
          className="text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load more subdomains"}
        </button>
      </td>
    </tr>
  );
}

function ChildEmptyRow({
  rows,
  loading,
  error,
  columnCount,
}: {
  rows: Row<HostAsset>[];
  loading: boolean;
  error: string | null;
  columnCount: number;
}) {
  if (rows.length > 0 || loading || error) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3 text-xs text-slate-400">
        No subdomains found for this IP.
      </td>
    </tr>
  );
}

function IpGroupChildren({
  ip,
  rows,
  childPage,
  loading,
  columnCount,
  onLoadMore,
}: {
  ip: string;
  rows: Row<HostAsset>[];
  childPage: ChildPageState | undefined;
  loading: boolean;
  columnCount: number;
  onLoadMore: (ip: string, page: number) => void;
}) {
  return (
    <>
      {rows.map((row) => (
        <HostTableRow key={row.id} row={row} />
      ))}
      <ChildLoadingRow
        loading={loading}
        hasRows={rows.length > 0}
        columnCount={columnCount}
      />
      <ChildErrorRow error={childPage?.error ?? null} columnCount={columnCount} />
      <ChildLoadMoreRow
        ip={ip}
        childPage={childPage}
        loading={loading}
        columnCount={columnCount}
        onLoadMore={onLoadMore}
      />
      <ChildEmptyRow
        rows={rows}
        loading={loading}
        error={childPage?.error ?? null}
        columnCount={columnCount}
      />
    </>
  );
}

function IpGroupSection({
  group,
  rows,
  expanded,
  childPage,
  loading,
  columnCount,
  onToggle,
  onLoadMore,
}: {
  group: IpGroup;
  rows: Row<HostAsset>[];
  expanded: boolean;
  childPage: ChildPageState | undefined;
  loading: boolean;
  columnCount: number;
  onToggle: (ip: string) => void;
  onLoadMore: (ip: string, page: number) => void;
}) {
  return (
    <>
      <IpGroupHeader
        group={group}
        expanded={expanded}
        columnCount={columnCount}
        onToggle={() => {
          onToggle(group.ip);
        }}
      />
      {expanded ? (
        <IpGroupChildren
          ip={group.ip}
          rows={rows}
          childPage={childPage}
          loading={loading}
          columnCount={columnCount}
          onLoadMore={onLoadMore}
        />
      ) : null}
    </>
  );
}

export function RootPagination({
  pagination,
  loading,
  onLoadMore,
}: {
  pagination: ScanPagination | null;
  loading: boolean;
  onLoadMore: () => void;
}) {
  if (!pagination?.hasNext) return null;
  return (
    <div className="flex justify-center">
      <button
        type="button"
        disabled={loading}
        onClick={onLoadMore}
        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        {loading ? "Loading IP groups…" : "Load more IP groups"}
      </button>
    </div>
  );
}

export function IpGroupedTableHeader({
  headerGroups,
}: {
  headerGroups: HeaderGroup<HostAsset>[];
}) {
  return (
    <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
      {headerGroups.map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <th
              key={header.id}
              className="h-11 px-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              {header.isPlaceholder
                ? null
                : flexRender(header.column.columnDef.header, header.getContext())}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
}

export interface IpGroupedTableBodyProps {
  groups: IpGroup[];
  rowsByIp: Map<string, Row<HostAsset>[]>;
  expandedIps: Set<string>;
  childPages: Record<string, ChildPageState>;
  loadingIps: Set<string>;
  loading: boolean;
  error: string | null;
  columnCount: number;
  onToggle: (ip: string) => void;
  onLoadMore: (ip: string, page: number) => void;
}

export function IpGroupedTableBody({
  groups,
  rowsByIp,
  expandedIps,
  childPages,
  loadingIps,
  loading,
  error,
  columnCount,
  onToggle,
  onLoadMore,
}: IpGroupedTableBodyProps) {
  return (
    <tbody className="divide-y divide-slate-100">
      {groups.map((group) => (
        <IpGroupSection
          key={group.ip}
          group={group}
          rows={rowsByIp.get(group.ip) ?? []}
          expanded={expandedIps.has(group.ip)}
          childPage={childPages[group.ip]}
          loading={loadingIps.has(group.ip)}
          columnCount={columnCount}
          onToggle={onToggle}
          onLoadMore={onLoadMore}
        />
      ))}
      {loading && groups.length === 0 ? (
        <tr>
          <td colSpan={columnCount} className="px-4 py-10 text-center text-xs text-slate-400">
            Loading IP groups…
          </td>
        </tr>
      ) : null}
      {!loading && groups.length === 0 && !error ? (
        <tr>
          <td colSpan={columnCount} className="px-4 py-10 text-center text-xs text-slate-400">
            No IP groups found for this scan.
          </td>
        </tr>
      ) : null}
      {error ? (
        <tr>
          <td colSpan={columnCount} className="px-4 py-3 text-xs text-rose-600" role="alert">
            {error}
          </td>
        </tr>
      ) : null}
    </tbody>
  );
}

export function RootStatus({
  pagination,
  loadedHosts,
}: {
  pagination: ScanPagination | null;
  loadedHosts: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
      <span>
        {pagination
          ? `${pagination.total} IP groups · ${loadedHosts} subdomains loaded`
          : "Loading IP groups…"}
      </span>
      {pagination ? (
        <span>
          Page {pagination.page} of {String(pagination.totalPages)}
        </span>
      ) : null}
    </div>
  );
}

