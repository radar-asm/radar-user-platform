"use client";

import type { InitialHosts } from "@/app/types";
import { useScanner } from "@/context/ScannerProvider";
import { useEffect, useState } from "react";
import { ActionableFindingsSection } from "./actionable-finding/actionable-findings-section";
import { DashboardMetricCards } from "./dashboard-metrics";
import {
  DashboardTableSection,
  useDashboardScanView,
} from "./data-table/dashboard-table-section";
import { InfrastructureMapSection } from "./infrastructure-map/infrastructure-map-section";

type WorkspaceView = "command" | "map";

interface ScanStatusLike {
  status?: string;
}

export function DashboardClientComponentContainer({
  initialHosts,
  organizationId,
}: {
  initialHosts: InitialHosts;
  organizationId?: number | undefined;
}) {
  const {
    hosts,
    loading,
    summary,
    liveSummary,
    liveHosts,
    activeScan,
    livePagination,
    liveFilters,
    hydrateInitialHosts,
  } = useScanner();

  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("command");

  const { view, selectTableView } = useDashboardScanView({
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
  });

  useEffect(() => {
    hydrateInitialHosts(initialHosts);
  }, [initialHosts, hydrateInitialHosts]);

  const activeScanForWorkspace = view.activeScanForWorkspace ?? null;
  const scanId = activeScanForWorkspace?.scanId ?? null;
  const scanActive = activeScanForWorkspace?.status === "running";
  const isMapView = workspaceView === "map";

  return (
    <div className="space-y-6">
      <DashboardMetricCards
        summary={view.cardsSummary}
        loading={view.cardsLoading}
        faded={view.tableLoading}
      />

      <div className="flex items-center justify-between border-b pb-3">
        <span className="text-sm font-medium">
          {isMapView ? "Infrastructure Map" : "Actionable Findings"}
        </span>
        <InfoViewer
          activeScan={activeScanForWorkspace}
          value={workspaceView}
          onSelect={setWorkspaceView}
        />
      </div>

      {isMapView ? (
        <InfrastructureMapSection
          organizationId={organizationId}
          scanId={scanId}
          scanActive={scanActive}
        />
      ) : (
        <ActionableFindingsSection
          organizationId={organizationId}
          scanId={scanId}
          scanActive={scanActive}
        />
      )}

      <DashboardTableSection
        organizationId={organizationId}
        view={view}
        onSelectView={selectTableView}
      />
    </div>
  );
}

function InfoViewer({
  value,
  onSelect,
}: {
  activeScan: ScanStatusLike | null;
  value: WorkspaceView;
  onSelect: (view: WorkspaceView) => void;
}) {
  const isCommand = value === "command";

  return (
    <div
      role="group"
      aria-label="Workspace view"
      className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
    >
      <button
        type="button"
        aria-pressed={isCommand}
        onClick={() => {
          onSelect("command");
        }}
        className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
          isCommand
            ? "bg-white text-blue-700 shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        Findings
      </button>
      <button
        type="button"
        aria-pressed={!isCommand}
        onClick={() => {
          onSelect("map");
        }}
        className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
          !isCommand
            ? "bg-white text-blue-700 shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        Infra Map
      </button>
    </div>
  );
}
