"use client";

import type {
  ActiveScanContext,
  InitialHosts,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import { useCallback, useMemo, useState } from "react";
import {
  getActiveScanForWorkspace,
  getDashboardTableView,
  getStreamedFilterOptions,
  getTableFilterOptions,
  type DashboardTableView,
  type DashboardTableViewSelection,
} from "../dashboard-view-model";
import type { HostAsset } from "../utils";
import { DataTable } from "./data-table";

interface DashboardScanData {
  initialHosts: InitialHosts;
  organizationId?: number | undefined;
  hosts: HostAsset[];
  loading: boolean;
  summary: ScanSummary | null;
  liveSummary: ScanSummary | null;
  liveHosts: HostAsset[];
  activeScan: ActiveScanContext | null;
  livePagination: ScanPagination | undefined;
  liveFilters: ScanFilterOptions | undefined;
}

export interface DashboardScanView {
  activeScanForWorkspace: ActiveScanContext | null;
  showingLiveScan: boolean;
  tableHosts: HostAsset[];
  tableLoading: boolean;
  tableScanId: number;
  tablePagination: ScanPagination | undefined;
  tableFilterOptions: ScanFilterOptions;
  cardsSummary: ScanSummary | null;
  cardsLoading: boolean;
}

function useDashboardViewSelection(
  activeScan: ActiveScanContext | null,
  organizationId: number | undefined,
) {
  const [selection, setSelection] =
    useState<DashboardTableViewSelection | null>(null);
  const activeScanForWorkspace = getActiveScanForWorkspace(
    activeScan,
    organizationId,
  );
  const selectedView = getDashboardTableView(
    selection,
    organizationId,
    activeScanForWorkspace,
  );
  const selectTableView = useCallback(
    (view: DashboardTableView) => {
      setSelection({
        organizationId,
        scanId: activeScanForWorkspace?.scanId ?? null,
        view,
      });
    },
    [activeScanForWorkspace?.scanId, organizationId],
  );

  return {
    activeScanForWorkspace,
    selectedView,
    selectTableView,
  };
}

function useDashboardTableFilters(
  tableHosts: HostAsset[],
  showingLiveScan: boolean,
  initialFilters: ScanFilterOptions | undefined,
  liveFilters: ScanFilterOptions | undefined,
) {
  const streamedFilterOptions = useMemo(
    () => getStreamedFilterOptions(tableHosts),
    [tableHosts],
  );
  return useMemo(
    () =>
      getTableFilterOptions(
        showingLiveScan,
        initialFilters,
        liveFilters,
        streamedFilterOptions,
      ),
    [initialFilters, liveFilters, showingLiveScan, streamedFilterOptions],
  );
}

export function useDashboardScanView({
  initialHosts,
  organizationId,
  hosts,
  loading,
  summary,
  liveSummary,
  liveHosts,
  activeScan,
  livePagination,
  liveFilters,
}: DashboardScanData) {
  const { activeScanForWorkspace, selectedView, selectTableView } =
    useDashboardViewSelection(activeScan, organizationId);
  const currentActiveScan =
    selectedView === "live" ? activeScanForWorkspace : null;
  const showingLiveScan = currentActiveScan !== null;
  const tableHosts = showingLiveScan ? liveHosts : hosts;
  const tableLoading = showingLiveScan && loading;
  const tableScanId = currentActiveScan?.scanId ?? initialHosts.scanId;
  const tablePagination = showingLiveScan
    ? livePagination
    : initialHosts.pagination;
  const cardsSummary = showingLiveScan ? liveSummary : summary;
  const tableFilterOptions = useDashboardTableFilters(
    tableHosts,
    showingLiveScan,
    initialHosts.filters,
    liveFilters,
  );

  return {
    view: {
      activeScanForWorkspace,
      showingLiveScan,
      tableHosts,
      tableLoading,
      tableScanId,
      tablePagination,
      tableFilterOptions,
      cardsSummary,
      cardsLoading: showingLiveScan && loading && !cardsSummary,
    } satisfies DashboardScanView,
    selectTableView,
  };
}

function TableViewSwitcher({
  activeScan,
  showingLiveScan,
  onSelect,
}: {
  activeScan: ActiveScanContext | null;
  showingLiveScan: boolean;
  onSelect: (view: DashboardTableView) => void;
}) {
  const isRunning = activeScan?.status === "running";

  return (
    <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
      <button
        type="button"
        onClick={() => {
          onSelect("live");
        }}
        disabled={!activeScan}
        aria-pressed={showingLiveScan}
        className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${showingLiveScan ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
      >
        {isRunning ? "Live scan" : "Current scan"}
        {isRunning ? (
          <span className="ml-2 inline-block size-1.5 animate-pulse rounded-full bg-blue-600 align-middle" />
        ) : null}
      </button>
      <button
        type="button"
        onClick={() => {
          onSelect("history");
        }}
        aria-pressed={!showingLiveScan}
        className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${!showingLiveScan ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
      >
        Workspace history
      </button>
    </div>
  );
}

export function DashboardTableSection({
  organizationId,
  view,
  onSelectView,
}: {
  organizationId?: number | undefined;
  view: DashboardScanView;
  onSelectView: (view: DashboardTableView) => void;
}) {
  const tableKey = [
    view.showingLiveScan ? "live" : "history",
    String(view.tableScanId),
    String(organizationId ?? "workspace"),
  ].join("-");

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Scan data
          </h3>
          <p className="text-xs text-slate-400">
            Workspace history and active scan results are kept separate.
          </p>
        </div>
        <TableViewSwitcher
          activeScan={view.activeScanForWorkspace}
          showingLiveScan={view.showingLiveScan}
          onSelect={onSelectView}
        />
      </div>
      <DataTable
        key={tableKey}
        data={view.tableHosts}
        loading={view.tableLoading}
        scanId={view.tableScanId}
        groupingSource={view.showingLiveScan ? "memory" : "api"}
        pagination={view.tablePagination}
        filterOptions={view.tableFilterOptions}
        filtersLoading={view.tableLoading}
      />
    </section>
  );
}
