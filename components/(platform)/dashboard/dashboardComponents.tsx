"use client"
import { DataTable } from "./data-table";
import React, { useCallback } from "react";
import { useAsyncScannerLogic } from "./useScanner";
import { useScannerVulnMetrics } from "./useScanner";
import { MiddleDashboardPanel } from './middleDashboardPanel';
import { DashboardCard } from './container';
import { InitialHosts, MetricCard, ScanFilterOptions } from '@/app/types';
import { useOrganization } from '@/context/organizationProvider';
import { getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';

export function DashboardClientComponentContainer({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  const { requestValidation } = useOrganization();

  const handleRequiresValidation = useCallback((domain: string, message: string) => {
    requestValidation(domain, message);
  }, [requestValidation]);

  const { loading, hosts, handleStartScan } = useAsyncScannerLogic(
    initialHosts,
    handleRequiresValidation
  );
  const [hasStartedScan, setHasStartedScan] = React.useState(false);

  const startScan = async (target: string, isOsintMode: boolean) => {
    setHasStartedScan(true);
    return handleStartScan(target, isOsintMode);
  };

  const { cardsData } = useScannerVulnMetrics(hosts);
  const streamedFilterOptions = React.useMemo<ScanFilterOptions>(() => ({
    ASN: [...new Set(hosts.map((host) => host.asn).filter((value): value is string => Boolean(value)))],
    httpStatus: [...new Set(hosts.map((host) => getHttpIntel(host)?.status ?? 0))],
    Ports: [...new Set(hosts.flatMap((host) => host.open_ports.map(({ port }: { port: number }) => port)))],
    webTechStack: [...new Set(hosts.flatMap(getWebTechBadges))],
  }), [hosts]);

  return (
    <>
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${loading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} loading={loading} />
        ))}
      </div>
      <MiddleDashboardPanel
        onStartScan={startScan}
        loading={loading}
      />
      <DataTable
        data={hosts}
        loading={loading}
        scanId={initialHosts.scanId}
        pagination={hasStartedScan ? undefined : initialHosts.pagination}
        filterOptions={hasStartedScan ? streamedFilterOptions : initialHosts.filters}
        filtersLoading={hasStartedScan && loading}
      />

    </>
  );
}