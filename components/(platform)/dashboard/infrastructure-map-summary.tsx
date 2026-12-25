import {
  CircleHelp,
  Cloud,
  Database,
  Network,
  Server,
  ShieldCheck,
} from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

type Summary = InfrastructureMapResponse["summary"];

function Metric({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  detail?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2 text-slate-500">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">{label}</span>
        {icon}
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
      {detail ? (
        <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
      ) : null}
    </div>
  );
}

export function InfrastructureMapSummary({ summary }: { summary: Summary }) {
  const enrichmentCoverage = summary.totalIPs > 0
    ? Math.round((summary.enrichedIPs / summary.totalIPs) * 100)
    : 0;

  const metrics = [
    {
      label: "Enrichment coverage",
      value: `${enrichmentCoverage}%`,
      detail: String(summary.enrichedIPs.toLocaleString()) + " of " + String(summary.totalIPs.toLocaleString()) + " IPs enriched",
      icon: <ShieldCheck className="size-4" />,
    },
    { label: "Cloud IPs", value: summary.cloudIPs, icon: <Cloud className="size-4" /> },
    { label: "Hosting", value: summary.hostingIPs, icon: <Database className="size-4" /> },
    { label: "Reverse proxy", value: summary.proxyIPs, icon: <Network className="size-4" /> },
    { label: "Non-cloud IPs", value: summary.nonCloudIPs, icon: <Server className="size-4" /> },
    { label: "Unknown", value: summary.unknownClassificationIPs, icon: <CircleHelp className="size-4" /> },
  ];

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">Infrastructure signals</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => (
          <Metric key={metric.label} {...metric} />
        ))}
      </div>
    </div>
  );
}
