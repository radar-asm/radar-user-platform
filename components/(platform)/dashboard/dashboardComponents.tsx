"use client";

import { InitialHosts, MetricCard, ScanFilterOptions } from "@/app/types";
import { useAuth } from "@/context/AuthContext";
import { useScanner } from "@/context/ScannerProvider";
import { getHttpIntel, getWebTechBadges } from "@/helpers/badgeInfo";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { AlertTriangle, Heart, ShieldCheck } from "lucide-react";
import React from "react";
import { AuditorMiddleDashboardPanelClientComponent } from "./auditorMiddleDashboardComponent";
import { DashboardCard } from "./container";
import { DataTable } from "./data-table";
import { MiddleDashboardPanel } from "./middleDashboardPanel";

export function DashboardClientComponentContainer({
  initialHosts,
  organizationId,
}: {
  initialHosts: InitialHosts;
  organizationId?: number;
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
  const [tableViewSelection, setTableViewSelection] = React.useState<{
    organizationId: number | undefined;
    scanId: number | null;
    view: "history" | "live";
  } | null>(null);
  const activeScanForWorkspace =
    activeScan &&
    (organizationId === undefined || activeScan.organizationId === organizationId)
      ? activeScan
      : null;
  const selectedTableView =
    tableViewSelection !== null &&
    tableViewSelection.organizationId === organizationId &&
    tableViewSelection.scanId === (activeScanForWorkspace?.scanId ?? null)
      ? tableViewSelection.view
      : null;
  const tableView =
    selectedTableView ?? (activeScanForWorkspace ? "live" : "history");

  React.useEffect(() => {
    hydrateInitialHosts(initialHosts);
  }, [initialHosts, hydrateInitialHosts]);

  const currentActiveScan = tableView === "live" ? activeScanForWorkspace : null;
  const showingLiveScan = currentActiveScan !== null;
  const tableHosts = showingLiveScan ? liveHosts : hosts;
  const tableLoading = showingLiveScan && loading;
  const tableScanId = currentActiveScan?.scanId ?? initialHosts.scanId;
  const tablePagination = showingLiveScan ? livePagination : initialHosts.pagination;
  const cardsSummary = showingLiveScan ? liveSummary : summary;
  // Missing summary is an empty-data state, not a loading state.
  // Skeletons are reserved for an active scan whose summary is still pending.
  const cardsLoading = showingLiveScan && loading && !cardsSummary;

  const streamedFilterOptions = React.useMemo<ScanFilterOptions>(() => ({
    ASN: [
      ...new Set(
        tableHosts
          .map((host) => host.asn)
          .filter((value): value is string => Boolean(value)),
      ),
    ],
    httpStatus: [...new Set(tableHosts.map((host) => getHttpIntel(host)?.status ?? 0))],
    Ports: [
      ...new Set(
        tableHosts.flatMap((host) =>
          Array.isArray(host.open_ports) ? host.open_ports.map(({ port }) => port) : [],
        ),
      ),
    ],
    webTechStack: [...new Set(tableHosts.flatMap(getWebTechBadges))],
  }), [tableHosts]);

  const tableFilterOptions = React.useMemo<ScanFilterOptions>(() => {
    if (!showingLiveScan || !liveFilters) {
      return showingLiveScan
        ? streamedFilterOptions
        : initialHosts.filters || streamedFilterOptions;
    }

    return {
      ASN: [...new Set([...liveFilters.ASN, ...streamedFilterOptions.ASN])],
      httpStatus: [...new Set([...liveFilters.httpStatus, ...streamedFilterOptions.httpStatus])],
      Ports: [...new Set([...liveFilters.Ports, ...streamedFilterOptions.Ports])],
      webTechStack: [...new Set([...liveFilters.webTechStack, ...streamedFilterOptions.webTechStack])],
    };
  }, [initialHosts.filters, liveFilters, showingLiveScan, streamedFilterOptions]);

  const cardsData: MetricCard[] = [
    {
      id: 1,
      title: "global risk score",
      bigNumber: cardsSummary?.globalRiskScore ?? "—",
      greyText: "Perimetral exposure rating",
      icon: <ShieldCheck />,
      color: cardsSummary?.globalRiskScore === "HIGH"
        ? "text-red-500"
        : cardsSummary
          ? "text-emerald-500"
          : "text-zinc-500",
    },
    {
      id: 2,
      title: "total assets discovered",
      bigNumber: cardsSummary?.totalAssets ?? "—",
      greyText: "Live infrastructure targets",
      icon: <Heart />,
      color: cardsSummary && cardsSummary.totalAssets > 0 ? "text-blue-400" : "text-zinc-500",
    },
    {
      id: 3,
      title: "attack surface alerts",
      bigNumber: cardsSummary?.totalVulnerabilities ?? "—",
      greyText: cardsSummary
        ? `${cardsSummary.criticalHosts} hosts require urgent isolation`
        : "Awaiting scan finalization",
      icon: <AlertTriangle />,
      color: cardsSummary && cardsSummary.totalVulnerabilities > 0 ? "text-red-500" : "text-zinc-500",
    },
    {
      id: 4,
      title: "server identity verification",
      bigNumber: cardsSummary?.verifiedServers ?? "—",
      greyText: "Hosts with active fingerprints",
      icon: <ShieldCheck />,
      color: cardsSummary && cardsSummary.verifiedServers > 0 ? "text-amber-400" : "text-zinc-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${tableLoading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} loading={cardsLoading} />
        ))}
      </div>

      {user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL
        ? <MiddleDashboardPanel />
        : <AuditorMiddleDashboardPanelClientComponent loading={loading} />}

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

          <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() =>
                setTableViewSelection({
                  organizationId,
                  scanId: activeScanForWorkspace?.scanId ?? null,
                  view: "live",
                })
              }
              disabled={!activeScanForWorkspace}
              aria-pressed={showingLiveScan}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${showingLiveScan ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              {activeScanForWorkspace?.status === "running" ? "Live scan" : "Current scan"}
              {activeScanForWorkspace?.status === "running" && (
                <span className="ml-2 inline-block size-1.5 animate-pulse rounded-full bg-blue-600 align-middle" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setTableViewSelection({
                  organizationId,
                  scanId: activeScanForWorkspace?.scanId ?? null,
                  view: "history",
                })
              }
              aria-pressed={!showingLiveScan}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${!showingLiveScan ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              Workspace history
            </button>
          </div>
        </div>

        <DataTable
          key={`${showingLiveScan ? "live" : "history"}-${tableScanId}-${organizationId ?? "workspace"}`}
          data={tableHosts}
          loading={tableLoading}
          scanId={tableScanId}
          pagination={tablePagination}
          filterOptions={tableFilterOptions}
          filtersLoading={tableLoading}
        />
      </section>
    </div>
  );
}
