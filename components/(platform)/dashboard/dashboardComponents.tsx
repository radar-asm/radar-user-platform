"use client";
import { InitialHosts, MetricCard, ScanFilterOptions } from '@/app/types';
import { AlertTriangle, Heart, ShieldCheck } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import { useScanner } from '@/context/ScannerProvider';
import { getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';
import { TENANT_TYPES } from '@/helpers/dictionary';
import React from "react";
import { AuditorMiddleDashboardPanelClientComponent } from './auditorMiddleDashboardComponent';
import { DashboardCard } from './container';
import { DataTable } from "./data-table";
import { MiddleDashboardPanel } from './middleDashboardPanel';


export function DashboardClientComponentContainer({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  const { hosts, loading, summary, hydrateInitialHosts } = useScanner();

  React.useEffect(() => {
    hydrateInitialHosts(initialHosts);
  }, [initialHosts, hydrateInitialHosts]);

  const cardsData: MetricCard[] = [
    {
      id: 1,
      title: "global risk score",
      bigNumber: summary?.globalRiskScore ?? "—",
      greyText: "Perimetral exposure rating",
      icon: <ShieldCheck />,
      color: summary?.globalRiskScore === "HIGH" ? "text-red-500" : summary ? "text-emerald-500" : "text-zinc-500",
    },
    {
      id: 2,
      title: "total assets discovered",
      bigNumber: summary?.totalAssets ?? "—",
      greyText: "Live infrastructure targets",
      icon: <Heart />,
      color: summary && summary.totalAssets > 0 ? "text-blue-400" : "text-zinc-500",
    },
    {
      id: 3,
      title: "attack surface alerts",
      bigNumber: summary?.totalVulnerabilities ?? "—",
      greyText: summary ? `${summary.criticalHosts} hosts require urgent isolation` : "Awaiting scan finalization",
      icon: <AlertTriangle />,
      color: summary && summary.totalVulnerabilities > 0 ? "text-red-500" : "text-zinc-500",
    },
    {
      id: 4,
      title: "server identity verification",
      bigNumber: summary?.verifiedServers ?? "—",
      greyText: "Hosts with active fingerprints",
      icon: <ShieldCheck />,
      color: summary && summary.verifiedServers > 0 ? "text-amber-400" : "text-zinc-500",
    },
  ];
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
          <DashboardCard item={item} key={item.id} loading={!summary} />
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