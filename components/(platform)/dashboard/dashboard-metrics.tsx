"use client";

import type { MetricCard, ScanSummary } from "@/app/types";
import { AlertTriangle, Heart, ShieldCheck } from "lucide-react";
import { DashboardCard } from "./container";

function getRiskCard(summary: ScanSummary | null): MetricCard {
  return {
    id: 1,
    title: "global risk score",
    bigNumber:
      summary?.globalRiskScore === "HIGH"
        ? "Action Required"
        : (summary?.globalRiskScore ?? "—"),
    greyText: "Perimetral exposure rating",
    icon: <ShieldCheck />,
    color:
      summary?.globalRiskScore === "HIGH"
        ? "text-red-500"
        : summary
          ? "text-emerald-500"
          : "text-zinc-500",
  };
}

function getAssetsCard(summary: ScanSummary | null): MetricCard {
  return {
    id: 2,
    title: "total assets discovered",
    bigNumber: summary?.totalAssets ?? "—",
    greyText: "Live infrastructure targets",
    icon: <Heart />,
    color:
      summary && summary.totalAssets > 0 ? "text-blue-400" : "text-zinc-500",
  };
}

function getAlertsCard(summary: ScanSummary | null): MetricCard {
  return {
    id: 3,
    title: "attack surface alerts",
    bigNumber: summary?.totalVulnerabilities ?? "—",
    greyText: summary
      ? `${String(summary.criticalHosts)} hosts require urgent isolation`
      : "Awaiting scan finalization",
    icon: <AlertTriangle />,
    color:
      summary && summary.totalVulnerabilities > 0
        ? "text-red-500"
        : "text-zinc-500",
  };
}

function getVerifiedServersCard(summary: ScanSummary | null): MetricCard {
  return {
    id: 4,
    title: "server identity verification",
    bigNumber: summary?.verifiedServers ?? "—",
    greyText: "Hosts with active fingerprints",
    icon: <ShieldCheck />,
    color:
      summary && summary.verifiedServers > 0
        ? "text-amber-400"
        : "text-zinc-500",
  };
}

function getDashboardMetricCards(summary: ScanSummary | null): MetricCard[] {
  return [
    getRiskCard(summary),
    getAssetsCard(summary),
    getAlertsCard(summary),
    getVerifiedServersCard(summary),
  ];
}

export function DashboardMetricCards({
  summary,
  loading,
  faded,
}: {
  summary: ScanSummary | null;
  loading: boolean;
  faded: boolean;
}) {
  const cards = getDashboardMetricCards(summary);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${faded ? "opacity-60" : "opacity-100"}`}
    >
      {cards.map((item) => (
        <DashboardCard item={item} key={item.id} loading={loading} />
      ))}
    </div>
  );
}
