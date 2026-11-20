"use client";
import { InitialHosts, MetricCard, ScanFilterOptions } from '@/app/types';
import { useAuth } from '@/context/AuthContext';
import { useScanner } from '@/context/ScannerProvider';
import { getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';
import { TENANT_TYPES } from '@/helpers/dictionary';
import React from "react";
import { AuditorMiddleDashboardPanelClientComponent } from './auditorMiddleDashboardComponent';
import { DashboardCard } from './container';
import { DataTable } from "./data-table";
import { MiddleDashboardPanel } from './middleDashboardPanel';
import { useScannerVulnMetrics } from "./useScanner";

export function DashboardClientComponentContainer({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  const { hosts, loading, hydrateInitialHosts } = useScanner();

  React.useEffect(() => {
    hydrateInitialHosts(initialHosts);
  }, [initialHosts, hydrateInitialHosts]);

  const { cardsData } = useScannerVulnMetrics(hosts);
  const { user } = useAuth()

  const streamedFilterOptions = React.useMemo<ScanFilterOptions>(() => ({
    ASN: [...new Set(hosts.map((host) => host.asn).filter((value): value is string => Boolean(value)))],
    httpStatus: [...new Set(hosts.map((host) => getHttpIntel(host)?.status ?? 0))],
    Ports: [...new Set(hosts.flatMap((host) => host.open_ports.map(({ port }: { port: number }) => port)))],
    webTechStack: [...new Set(hosts.flatMap(getWebTechBadges))],
  }), [hosts]);

  return (
    <div className="space-y-6">
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${loading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} loading={loading} />
        ))}
      </div>
      {user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL ? <MiddleDashboardPanel /> : <AuditorMiddleDashboardPanelClientComponent loading={loading} />


      }
      <DataTable
        data={hosts}
        loading={loading}
        scanId={initialHosts.scanId}
        pagination={initialHosts.pagination || undefined}
        filterOptions={initialHosts.filters || streamedFilterOptions}
        filtersLoading={loading}
      />
    </div>
  );
}