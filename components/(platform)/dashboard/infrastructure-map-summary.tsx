import {
  Cloud,
  Database,
  Globe2,
  Network,
  Server,
  ShieldCheck,
} from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-[11px] font-semibold uppercase tracking-wide">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

export function InfrastructureMapSummary({
  summary,
}: {
  summary: InfrastructureMapResponse["summary"];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
      <Metric label="IP addresses" value={summary.totalIPs} icon={<Network className="size-4" />} />
      <Metric label="Hosts" value={summary.totalHosts} icon={<Server className="size-4" />} />
      <Metric label="Countries" value={summary.totalCountries} icon={<Globe2 className="size-4" />} />
      <Metric label="ASNs" value={summary.totalASNs} icon={<Database className="size-4" />} />
      <Metric label="Cloud IPs" value={summary.cloudIPs} icon={<Cloud className="size-4" />} />
      <Metric label="Enriched IPs" value={summary.enrichedIPs} icon={<ShieldCheck className="size-4" />} />
    </div>
  );
}
