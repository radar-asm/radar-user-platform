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
    greyText:
      summary?.globalRiskScore === "HIGH"
        ? "Perimeter exposure rating"
        : "No critical findings",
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

function getSeverityCardColor(isHighRisk: boolean, hasValue: boolean): string {
  if (!hasValue) return "text-zinc-500";
  return isHighRisk ? "text-red-500" : "text-amber-500";
}

function getAlertsCard(summary: ScanSummary | null): MetricCard {
  const isHighRisk = summary?.globalRiskScore === "HIGH";
  const hasValue = Boolean(summary && summary.totalVulnerabilities > 0);

  return {
    id: 3,
    title: "attack surface alerts",
    bigNumber: summary?.totalVulnerabilities
      ? `${String(summary.totalVulnerabilities)} findings`
      : "—",
    greyText: summary
      ? `${String(summary.criticalHosts)} critical hosts`
      : "No completed scan yet",
    icon: <AlertTriangle />,
    color: getSeverityCardColor(isHighRisk, hasValue),
  };
}

function getVerifiedServersCard(summary: ScanSummary | null): MetricCard {
  const isHighRisk = summary?.globalRiskScore === "HIGH";
  const hasValue = Boolean(summary && summary.verifiedServers > 0);

  return {
    id: 4,
    title: "server identity verification",
    bigNumber: summary?.verifiedServers
      ? `${String(summary.verifiedServers)} / ${String(summary.totalAssets)}`
      : "—",
    greyText: "Hosts with active fingerprints",
    icon: <ShieldCheck />,
    color: getSeverityCardColor(isHighRisk, hasValue),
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
