import {
  Cloud,
  Database,
  Globe2,
  Network,
  Server,
  ShieldCheck,
  Building2,
  Layers3,
} from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function Metric({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  detail?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#111c2d] p-4">
      <div className="flex items-center justify-between gap-2 text-slate-400">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
          {label}
        </span>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-100">
        {value.toLocaleString()}
      </p>
      {detail ? (
        <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
      ) : null}
    </div>
  );
}

export function InfrastructureMapSummary({
  summary,
}: {
  summary: InfrastructureMapResponse["summary"];
}) {
  const enrichmentCoverage =
    summary.totalIPs > 0
      ? Math.round((summary.enrichedIPs / summary.totalIPs) * 100)
      : 0;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Metric
        label="IP addresses"
        value={summary.totalIPs}
        icon={<Network className="size-4" />}
      />
      <Metric
        label="Discovered hosts"
        value={summary.totalHosts}
        icon={<Server className="size-4" />}
      />
      <Metric
        label="Countries"
        value={summary.totalCountries}
        icon={<Globe2 className="size-4" />}
      />
      <Metric
        label="Network operators"
        value={summary.totalASNs}
        icon={<Database className="size-4" />}
      />
      <Metric
        label="Providers"
        value={summary.totalProviders}
        icon={<Building2 className="size-4" />}
      />
      <Metric
        label="Server fingerprints"
        value={summary.totalServers}
        icon={<Layers3 className="size-4" />}
      />
      <Metric
        label="Cloud IPs"
        value={summary.cloudIPs}
        icon={<Cloud className="size-4" />}
      />
      <Metric
        label="Enrichment coverage"
        value={enrichmentCoverage}
        icon={<ShieldCheck className="size-4" />}
        detail={`${summary.enrichedIPs.toLocaleString()} of ${summary.totalIPs.toLocaleString()} IPs enriched`}
      />
    </div>
  );
}
