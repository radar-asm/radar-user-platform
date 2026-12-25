"use client";

import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import type { Row } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import * as React from "react";
import {
  groupIpGroupsByAsn,
  type AsnGroup,
  type ChildPageState,
  type IpGroup,
} from "./ip-grouped-data-api";
import {
  ChildEmptyRow,
  ChildErrorRow,
  ChildLoadMoreRow,
  ChildLoadingRow,
} from "./ip-grouped-data-child-rows";

interface AsnGroupedDataTreeProps {
  groups: IpGroup[];
  rowsByIp: Map<string, Row<HostAsset>[]>;
  expandedIps: Set<string>;
  childPages: Record<string, ChildPageState>;
  loadingIps: Set<string>;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  complete: boolean;
  onToggleIp: (ip: string) => void;
  onLoadMore: (ip: string, page: number) => void;
  onLoadAll: () => void;
  onCollapseAll: () => void;
}

function HostDetails({
  rows,
  page,
  loading,
  ip,
  onLoadMore,
}: {
  rows: Row<HostAsset>[];
  page: ChildPageState | undefined;
  loading: boolean;
  ip: string;
  onLoadMore: (ip: string, page: number) => void;
}) {
  const columnCount = rows[0]?.getVisibleCells().length ?? 1;

  return (
    <div className="relative mt-2 ml-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-xs">
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-slate-50">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3 py-2 text-slate-700">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
          <ChildLoadingRow
            loading={loading}
            hasRows={rows.length > 0}
            columnCount={columnCount}
          />
          <ChildErrorRow error={page?.error ?? null} columnCount={columnCount} />
          <ChildEmptyRow
            rows={rows}
            loading={loading}
            error={page?.error ?? null}
            columnCount={columnCount}
          />
          <ChildLoadMoreRow
            ip={ip}
            childPage={page}
            loading={loading}
            columnCount={columnCount}
            onLoadMore={onLoadMore}
          />
        </tbody>
      </table>
    </div>
  );
}

function IpNode({
  ip,
  rows,
  expanded,
  page,
  loading,
  isLast,
  onToggle,
  onLoadMore,
}: {
  ip: IpGroup;
  rows: Row<HostAsset>[];
  expanded: boolean;
  page: ChildPageState | undefined;
  loading: boolean;
  isLast: boolean;
  onToggle: () => void;
  onLoadMore: (ip: string, page: number) => void;
}) {
  return (
    <div className="relative pl-6">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 w-4 border-b border-l border-slate-300 ${isLast ? "h-6 rounded-bl-sm" : "h-full"
          }`}
      />
      <div className="grid max-w-3xl grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_136px]">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggle}
          className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-left transition hover:border-sky-300 hover:bg-sky-50"
        >
          <span className="min-w-0">
            <span className="block truncate font-mono text-xs font-semibold text-slate-900">
              {ip.ip}
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-500">
              {ip.subdomainCount} subdomains
            </span>
          </span>
          <span className="shrink-0 text-sm text-slate-400">
            {expanded ? "▾" : "›"}
          </span>
        </button>
      </div>

      {expanded ? (
        <HostDetails
          rows={rows}
          page={page}
          loading={loading}
          ip={ip.ip}
          onLoadMore={onLoadMore}
        />
      ) : null}
    </div>
  );
}

function AsnTree({
  group,
  expanded,
  onToggleAsn,
  complete,
  rowsByIp,
  expandedIps,
  childPages,
  loadingIps,
  onToggleIp,
  onLoadMore,
}: {
  group: AsnGroup;
  expanded: boolean;
  onToggleAsn: () => void;
  complete: boolean;
  rowsByIp: Map<string, Row<HostAsset>[]>;
  expandedIps: Set<string>;
  childPages: Record<string, ChildPageState>;
  loadingIps: Set<string>;
  onToggleIp: (ip: string) => void;
  onLoadMore: (ip: string, page: number) => void;
}) {
  const totalSubdomains = React.useMemo(
    () => group.ips.reduce((total, ip) => total + ip.subdomainCount, 0),
    [group.ips],
  );

  return (
    <section className="relative grid grid-cols-1 gap-4 p-3.5 md:grid-cols-[220px_minmax(0,1fr)] md:items-start">
      <div className="relative">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggleAsn}
          className="flex w-full flex-col items-start rounded-lg border border-orange-200 bg-orange-50/50 p-3.5 text-left transition hover:border-orange-300 hover:bg-orange-50"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="truncate font-mono text-xs font-semibold text-orange-950">
              {group.asn ?? "Unknown ASN"}
            </span>
            <span className="text-xs text-orange-700">
              {expanded ? "▾" : "▸"}
            </span>
          </div>
          <span className="mt-1.5 text-[11px] tabular-nums text-slate-600">
            {group.ips.length} {complete ? "IPs" : "visible IPs"}
          </span>
          <span className="text-[11px] tabular-nums text-slate-500">
            {totalSubdomains} {complete ? "subdomains" : "visibles subdomains "}
          </span>
        </button>

        {expanded ? (
          <span
            aria-hidden="true"
            className="pointer-events-none hidden md:block md:absolute md:-right-4 md:top-7 md:h-px md:w-4 md:bg-slate-300"
          />
        ) : null}
      </div>

      {expanded ? (
        <div className="relative space-y-2 py-0.5">
          {group.ips.map((ip, index) => (
            <IpNode
              key={ip.ip}
              ip={ip}
              rows={rowsByIp.get(ip.ip) ?? []}
              expanded={expandedIps.has(ip.ip)}
              page={childPages[ip.ip]}
              loading={loadingIps.has(ip.ip)}
              isLast={index === group.ips.length - 1}
              onToggle={() => { onToggleIp(ip.ip); }}
              onLoadMore={onLoadMore}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function buildVisibleAsnGroups(groups: AsnGroup[], complete: boolean) {
  const visibleGroups = complete ? groups : groups.slice(0, 4);
  return visibleGroups.map((group) => ({
    ...group,
    ips: complete ? group.ips : group.ips.slice(0, 3),
  }));
}

export function AsnGroupedDataTree({
  groups,
  rowsByIp,
  expandedIps,
  childPages,
  loadingIps,
  loading,
  loadingMore,
  error,
  complete,
  onToggleIp,
  onLoadMore,
  onLoadAll,
  onCollapseAll,
}: AsnGroupedDataTreeProps) {
  const asnGroups = React.useMemo(() => groupIpGroupsByAsn(groups), [groups]);
  const visibleAsnGroups = React.useMemo(
    () => buildVisibleAsnGroups(asnGroups, complete),
    [asnGroups, complete],
  );
  const visibleIpCount = React.useMemo(
    () => visibleAsnGroups.reduce((total, group) => total + group.ips.length, 0),
    [visibleAsnGroups],
  );

  const [openAsns, setOpenAsns] = React.useState<Set<string>>(() => new Set());

  const handleCollapseAll = React.useCallback(() => {
    setOpenAsns(new Set());
    onCollapseAll();
  }, [onCollapseAll]);

  const toggleAsn = React.useCallback((key: string) => {
    setOpenAsns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-900">
            Flat View{" "}
            <span className="font-normal text-slate-500">
              (ASN → IP → Subdomains)
            </span>
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {complete
              ? `${String(asnGroups.length)} ASNs · ${String(groups.length)} IPs loaded`
              : `Preview · ${String(visibleAsnGroups.length)} ASNs · ${String(visibleIpCount)} IPs`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCollapseAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Collapse all
          </button>
          {!complete ? (
            <button
              type="button"
              disabled={loading || loadingMore || groups.length === 0}
              onClick={onLoadAll}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loadingMore ? "Loading tree…" : "Show All"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-2 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-orange-400" /> ASN
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-sky-500" /> IP
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500" /> Subdomains
        </span>
      </div>

      <div className="max-h-[640px] space-y-3 overflow-y-auto bg-slate-50/40 p-4">
        {loading && groups.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading Infrastructure
          </p>
        ) : null}
        {visibleAsnGroups.map((group, index) => {
          const asnKey = group.asn ?? `unknown-${String(index)}`;
          return (
            <AsnTree
              key={asnKey}
              group={group}
              expanded={openAsns.has(asnKey)}
              onToggleAsn={() => { toggleAsn(asnKey); }}
              complete={complete}
              rowsByIp={rowsByIp}
              expandedIps={expandedIps}
              childPages={childPages}
              loadingIps={loadingIps}
              onToggleIp={onToggleIp}
              onLoadMore={onLoadMore}
            />
          );
        })}
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"
          >
            {error}
          </p>
        ) : null}
        {!complete && !loading && !error ? (
          <p className="text-center text-xs text-slate-400">
            Limited preview. Load the full tree to view all IPs.
          </p>
        ) : null}
        {complete && groups.length === 0 && !loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No IPs found for this scan.
          </p>
        ) : null}
      </div>
    </div>
  );
}