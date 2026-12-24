"use client";

import type { InitialHosts } from "@/app/types";
import { useScanner } from "@/context/ScannerProvider";
import { useEffect } from "react";
import { DashboardMetricCards } from "./dashboard-metrics";
import { ActionableFindingsSection } from "./actionable-findings-section";
import { InfrastructureMapSection } from "./infrastructure-map-section";
import {
  DashboardTableSection,
  useDashboardScanView,
} from "./dashboard-table-section";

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

  return (
    <div className="space-y-6">
      <DashboardMetricCards
        summary={view.cardsSummary}
        loading={view.cardsLoading}
        faded={view.tableLoading}
      />
      <InfrastructureMapSection
        organizationId={organizationId}
        scanId={view.activeScanForWorkspace?.scanId ?? null}
        scanActive={view.activeScanForWorkspace !== null && view.activeScanForWorkspace.status !== "completed"}
      />
      <ActionableFindingsSection
        organizationId={organizationId}
        scanId={view.activeScanForWorkspace?.scanId ?? null}
        scanActive={view.activeScanForWorkspace?.status === "running"}
      />
      <DashboardTableSection
        organizationId={organizationId}
        view={view}
        onSelectView={selectTableView}
      />
    </div>
  );
}
