import { ArrowUpRight } from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function RankingPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-700/70 bg-[#111c2d] p-4">
      <div className="mb-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-300">
          {title}
        </h3>
        <p className="mt-1 text-[10px] text-slate-500">{description}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Infra({ data }: { data: InfrastructureMapResponse }) {
  return (
    <RankingPanel
      title="Infrastructure providers"
      description="Organizations operating the observed IP space."
    >
      {data.providers.slice(0, 5).map((item) => (
        <div
          key={item.provider}
          className="flex items-center justify-between gap-3"
        >
          <span className="min-w-0 truncate text-sm font-medium text-slate-100">
            {item.provider}
          </span>
          <span className="shrink-0 text-xs tabular-nums text-slate-300">
            {item.totalIPs.toLocaleString()} IPs
          </span>
        </div>
      ))}
      {data.providers.length === 0 ? (
        <p className="text-xs text-slate-500">
          No provider data for this selection.
        </p>
      ) : null}
    </RankingPanel>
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
      <RankingPanel
        title="Top network operators"
        description="Select an ASN to isolate its infrastructure."
      >
        {data.asns.slice(0, 5).map((item) => (
          <button
            key={item.asn}
            type="button"
            onClick={() => {
              onSelectAsn(item.asn);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-lg text-left transition hover:bg-slate-800/60"
          >
            <span className="min-w-0 py-1">
              <span className="block truncate text-sm font-semibold text-slate-100">
                {item.asn}
              </span>
              <span className="block truncate text-xs text-slate-400">
                {item.asnOwner ?? item.asname ?? "Owner unknown"}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs tabular-nums text-slate-300">
              {item.totalIPs.toLocaleString()} IPs{" "}
              <ArrowUpRight className="ml-1 inline size-3 text-sky-400" />
            </span>
          </button>
        ))}
        {data.asns.length === 0 ? (
          <p className="text-xs text-slate-500">
            No ASN data for this selection.
          </p>
        ) : null}
      </RankingPanel>
      <RankingPanel
        title="Server fingerprints"
        description="Filter by the detected web server signature."
      >
        {data.servers.slice(0, 5).map((item) => (
          <button
            key={item.fingerprint}
            type="button"
            onClick={() => {
              onSelectServer(item.fingerprint);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-lg text-left transition hover:bg-slate-800/60"
          >
            <span className="min-w-0 truncate py-1 text-sm font-medium text-slate-100">
              {item.fingerprint}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-slate-300">
              {item.totalIPs.toLocaleString()} IPs
            </span>
          </button>
        ))}
        {data.servers.length === 0 ? (
          <p className="text-xs text-slate-500">
            No server fingerprints found.
          </p>
        ) : null}
      </RankingPanel>
      <Infra data={data} />
    </div>
  );
}
