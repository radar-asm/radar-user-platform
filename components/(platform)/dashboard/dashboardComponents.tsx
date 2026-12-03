"use client";

import type { InitialHosts } from "@/app/types";
import { useAuth } from "@/context/AuthContext";
import { useScanner } from "@/context/ScannerProvider";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { useEffect } from "react";
import { AuditorMiddleDashboardPanelClientComponent } from "./auditorMiddleDashboardComponent";
import { DashboardMetricCards } from "./dashboard-metrics";
import {
  DashboardTableSection,
  useDashboardScanView,
} from "./dashboard-table-section";
import {
  MiddleDashboardPanel,
  type AttentionCve,
} from "./middleDashboardPanel";

export function DashboardClientComponentContainer({
  initialHosts,
  organizationId,
  attentionCves,
}: {
  initialHosts: InitialHosts;
  organizationId?: number | undefined;
  attentionCves?: AttentionCve[] | null;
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
  const { user } = useAuth();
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
      {user?.tenant_type !== TENANT_TYPES.COMPANY_INTERNAL ? (
        <AuditorMiddleDashboardPanelClientComponent loading={loading} />
      ) : (
        <MiddleDashboardPanel
          cves={attentionCves ?? null}
          organizationId={String(organizationId)}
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
