"use client";

import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import type { Row } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import * as React from "react";
import { groupIpGroupsByAsn, type AsnGroup, type ChildPageState, type IpGroup } from "./ip-grouped-data-api";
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
    <div className="mt-3 overflow-hidden rounded-xl border border-emerald-400/25 bg-slate-950/70">
      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <tbody className="divide-y divide-white/5">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-white/5">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2 text-slate-300">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <table className="w-full">
        <tbody>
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
  onToggle,
  onLoadMore,
}: {
  ip: IpGroup;
  rows: Row<HostAsset>[];
  expanded: boolean;
  page: ChildPageState | undefined;
  loading: boolean;
  onToggle: () => void;
  onLoadMore: (ip: string, page: number) => void;
}) {
  return (
    <div className="relative grid min-w-[690px] grid-cols-[minmax(230px,1fr)_minmax(190px,0.8fr)] items-start gap-4 pl-9">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-7 h-px w-7 bg-slate-500/80"
      />
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-blue-400/50 bg-gradient-to-br from-blue-950 to-slate-900 px-4 py-3 text-left shadow-sm transition hover:border-blue-300 hover:shadow-blue-950/40"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-500/15 text-blue-300">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="4" y="4" width="16" height="6" rx="1.5" />
              <rect x="4" y="14" width="16" height="6" rx="1.5" />
              <path d="M8 7h.01M8 17h.01M11 7h6M11 17h6" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block truncate font-mono text-sm font-semibold text-white">{ip.ip}</span>
            <span className="mt-1 block text-xs text-slate-400">{ip.subdomainCount} subdomains</span>
          </span>
        </span>
        <span className="text-lg text-slate-400 transition group-hover:text-white">{expanded ? "⌄" : "›"}</span>
      </button>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-4 top-9 h-px w-4 bg-slate-500/80"
        />
        <div className="flex min-h-[76px] items-center gap-3 rounded-xl border border-emerald-400/50 bg-gradient-to-br from-emerald-950/90 to-slate-900 px-4 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </span>
          <span className="text-sm font-medium text-white">{ip.subdomainCount} subdomains</span>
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
    </div>
  );
}

function AsnTree({
  group,
  complete,
  rowsByIp,
  expandedIps,
  childPages,
  loadingIps,
  onToggleIp,
  onLoadMore,
}: {
  group: AsnGroup;
  complete: boolean;
  rowsByIp: Map<string, Row<HostAsset>[]>;
  expandedIps: Set<string>;
  childPages: Record<string, ChildPageState>;
  loadingIps: Set<string>;
  onToggleIp: (ip: string) => void;
  onLoadMore: (ip: string, page: number) => void;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const totalSubdomains = group.ips.reduce((total, ip) => total + ip.subdomainCount, 0);

  return (
    <section className="flex min-w-0 items-start gap-7 rounded-2xl border border-white/10 bg-slate-900/55 p-4 shadow-lg shadow-black/10">
      <div className="relative w-[245px] shrink-0">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => {
            setCollapsed((value) => !value);
          }}
          className="flex min-h-[112px] w-full items-center gap-3 rounded-xl border border-violet-400/60 bg-gradient-to-br from-violet-950 to-slate-900 p-4 text-left transition hover:border-violet-300"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-500/20 text-violet-300">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-white">{group.asn ?? "ASN desconocido"}</span>
            <span className="mt-2 block text-xs text-slate-300">{group.ips.length} {complete ? "IPs" : "IPs visibles"}</span>
            <span className="mt-1 block text-xs text-slate-400">{totalSubdomains} {complete ? "subdomains" : "subdomains visibles"}</span>
          </span>
          <span className="text-slate-400">{collapsed ? "›" : "⌄"}</span>
        </button>
        {!collapsed ? (
          <span aria-hidden="true" className="pointer-events-none absolute -right-7 top-1/2 h-px w-7 bg-slate-500/80" />
        ) : null}
      </div>
      {!collapsed ? (
        <div className="relative min-w-0 flex-1 space-y-3 py-1">
          <span aria-hidden="true" className="pointer-events-none absolute -left-7 top-8 bottom-8 w-px bg-slate-500/80" />
          {group.ips.map((ip) => (
            <IpNode
              key={ip.ip}
              ip={ip}
              rows={rowsByIp.get(ip.ip) ?? []}
              expanded={expandedIps.has(ip.ip)}
              page={childPages[ip.ip]}
              loading={loadingIps.has(ip.ip)}
              onToggle={() => {
                onToggleIp(ip.ip);
              }}
              onLoadMore={onLoadMore}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function TreeToolbar({
  asnCount,
  ipCount,
  visibleAsnCount,
  visibleIpCount,
  complete,
  loading,
  loadingMore,
  hasGroups,
  onCollapseAll,
  onLoadAll,
}: {
  asnCount: number;
  ipCount: number;
  visibleAsnCount: number;
  visibleIpCount: number;
  complete: boolean;
  loading: boolean;
  loadingMore: boolean;
  hasGroups: boolean;
  onCollapseAll: () => void;
  onLoadAll: () => void;
}) {
  const summary = complete
    ? `${String(asnCount)} ASNs · ${String(ipCount)} IPs loaded`
    : `Vista previa · ${String(visibleAsnCount)} ASNs · ${String(visibleIpCount)} IPs`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold text-white">
          Flat View <span className="text-slate-400">(ASN → IP → Subdomains)</span>
        </h3>
        <p className="mt-1 text-xs text-slate-400">{summary}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onCollapseAll}
          className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          Contraer todo
        </button>
        {!complete ? (
          <button
            type="button"
            disabled={loading || loadingMore || !hasGroups}
            onClick={onLoadAll}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingMore ? "Cargando árbol…" : "Mostrar completo"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function TreeLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-white/10 px-5 py-3 text-xs text-slate-300">
      <span className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-violet-500" /> ASN
      </span>
      <span className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-blue-500" /> IP
      </span>
      <span className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-emerald-500" /> Subdominios
      </span>
    </div>
  );
}

function getVisibleAsnGroups(groups: AsnGroup[], complete: boolean) {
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
  const visibleAsnGroups = getVisibleAsnGroups(asnGroups, complete);
  const visibleIpCount = visibleAsnGroups.reduce(
    (total, group) => total + group.ips.length,
    0,
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#050d1b] text-white shadow-xl">
      <TreeToolbar
        asnCount={asnGroups.length}
        ipCount={groups.length}
        visibleAsnCount={visibleAsnGroups.length}
        visibleIpCount={visibleIpCount}
        complete={complete}
        loading={loading}
        loadingMore={loadingMore}
        hasGroups={groups.length > 0}
        onCollapseAll={onCollapseAll}
        onLoadAll={onLoadAll}
      />
      <TreeLegend />
      <div className="space-y-4 overflow-x-auto bg-[radial-gradient(#ffffff0d_0.7px,transparent_0.7px)] [background-size:20px_20px] p-5">
        {loading && groups.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            Cargando infraestructura…
          </p>
        ) : null}
        {visibleAsnGroups.map((group) => (
          <AsnTree
            key={group.asn ?? "unknown"}
            group={group}
            complete={complete}
            rowsByIp={rowsByIp}
            expandedIps={expandedIps}
            childPages={childPages}
            loadingIps={loadingIps}
            onToggleIp={onToggleIp}
            onLoadMore={onLoadMore}
          />
        ))}
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-400/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-300"
          >
            {error}
          </p>
        ) : null}
        {!complete && !loading && !error ? (
          <p className="text-center text-xs text-slate-500">
            Se muestran algunos nodos. Cargá el árbol completo para ver todas las IP.
          </p>
        ) : null}
        {complete && groups.length === 0 && !loading ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No se encontraron IP para esta exploración.
          </p>
        ) : null}
      </div>
    </div>
  );
}
