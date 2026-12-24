import { ArrowUpRight } from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function RankingPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function InfrastructureMapRankings({
  data,
  onSelectAsn,
  onSelectServer,
}: {
  data: InfrastructureMapResponse;
  onSelectAsn: (asn: string) => void;
  onSelectServer: (server: string) => void;
}) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <RankingPanel title="Top network operators">
        {data.asns.slice(0, 5).map((item) => (
          <button
            key={item.asn}
            type="button"
            onClick={() => onSelectAsn(item.asn)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-800">{item.asn}</span>
              <span className="block truncate text-xs text-slate-500">{item.asnOwner ?? item.asname ?? "Owner unknown"}</span>
            </span>
            <span className="shrink-0 text-right text-xs text-slate-600">{item.totalIPs.toLocaleString()} IPs <ArrowUpRight className="ml-1 inline size-3" /></span>
          </button>
        ))}
        {data.asns.length === 0 ? <p className="text-xs text-slate-400">No ASN data for this selection.</p> : null}
      </RankingPanel>
      <RankingPanel title="Server fingerprints">
        {data.servers.slice(0, 5).map((item) => (
          <button
            key={item.fingerprint}
            type="button"
            onClick={() => onSelectServer(item.fingerprint)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <span className="min-w-0 truncate text-sm font-medium text-slate-800">{item.fingerprint}</span>
            <span className="shrink-0 text-xs text-slate-600">{item.totalIPs.toLocaleString()} IPs</span>
          </button>
        ))}
        {data.servers.length === 0 ? <p className="text-xs text-slate-400">No server fingerprints found.</p> : null}
      </RankingPanel>
      <RankingPanel title="Infrastructure providers">
        {data.providers.slice(0, 5).map((item) => (
          <div key={item.provider} className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-sm font-medium text-slate-800">{item.provider}</span>
            <span className="shrink-0 text-xs text-slate-600">{item.totalIPs.toLocaleString()} IPs</span>
          </div>
        ))}
        {data.providers.length === 0 ? <p className="text-xs text-slate-400">No provider data for this selection.</p> : null}
      </RankingPanel>
    </div>
  );
}
