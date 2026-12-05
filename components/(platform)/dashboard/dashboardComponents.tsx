"use client";

import type { InitialHosts } from "@/app/types";
import { useScanner } from "@/context/ScannerProvider";
import { useEffect } from "react";
import { DashboardMetricCards } from "./dashboard-metrics";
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
      <DashboardTableSection
        organizationId={organizationId}
        view={view}
        onSelectView={selectTableView}
      />
    </div>
  );
}
