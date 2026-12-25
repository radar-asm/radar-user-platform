import { ArrowUpRight } from "lucide-react";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function pctWidth(value: number, max: number): string {
  if (max <= 0 || value <= 0) return "0%";
  return `${Math.max(4, Math.min(100, (value / max) * 100)).toFixed(1)}%`;
}

function ThinBar({
  value,
  max,
  className,
}: {
  value: number;
  max: number;
  className: string;
}) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200/80">
      <div
        className={`h-full rounded-full transition-all ${className}`}
        style={{ width: pctWidth(value, max) }}
      />
    </div>
  );
}

export function InfrastructureClassificationBar({
  summary,
}: {
  summary: InfrastructureMapResponse["summary"];
}) {
  const total = Math.max(summary.totalIPs, 1);
  const directPct = (summary.directIPs / total) * 100;
  const cloudPct = (summary.cloudIPs / total) * 100;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="font-medium text-slate-700">IP routing mix</span>
        <div className="flex items-center gap-4 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sky-600/75" />
            Direct {summary.directIPs}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500/80" />
            Cloud {summary.cloudIPs}
          </span>
          <span className="text-slate-400">
            Proxy {summary.proxyIPs} · Unclassified{" "}
            {summary.unknownClassificationIPs}
          </span>
        </div>
      </div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className="h-full bg-sky-600/75"
          style={{ width: `${directPct.toFixed(1)}%` }}
        />
        <div
          className="h-full bg-amber-500/80"
          style={{ width: `${cloudPct.toFixed(1)}%` }}
        />
      </div>
    </div>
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
  const asns = data.asns.slice(0, 5);
  const maxAsnIPs = Math.max(...asns.map((a) => a.totalIPs), 0);

  const servers = data.servers.slice(0, 5);
  const maxServerIPs = Math.max(...servers.map((s) => s.totalIPs), 0);

  const providers = data.providers.slice(0, 5);
  const maxProviderIPs = Math.max(...providers.map((p) => p.totalIPs), 0);

  return (
    <div className="space-y-3">
      <InfrastructureClassificationBar summary={data.summary} />

      <div className="grid gap-3 lg:grid-cols-3">
        <section className="min-w-0 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="mb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Top network operators
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Color marks ASNs with cloud IPs; width is IP share.
            </p>
          </div>
          <div className="space-y-3">
            {asns.map((item) => {
              const hasCloud = item.cloudIPs > 0;
              return (
                <button
                  key={item.asn}
                  type="button"
                  onClick={() => {
                    onSelectAsn(item.asn);
                  }}
                  className="group block w-full rounded-lg p-1.5 text-left transition hover:bg-white/90"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-800">
                        {item.asn}
                      </span>
                      {hasCloud ? (
                        <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 tabular-nums">
                          {item.cloudIPs} cloud
                        </span>
                      ) : null}
                      {item.countries > 1 ? (
                        <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] text-slate-600 tabular-nums">
                          {item.countries} countries
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-slate-600">
                      {item.totalIPs} IPs
                      <ArrowUpRight className="ml-1 inline size-3 text-slate-400 group-hover:text-sky-700" />
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {item.asname ?? item.asnOwner} · {item.totalHosts} hosts
                  </p>
                  <div className="mt-1.5">
                    <ThinBar
                      value={item.totalIPs}
                      max={maxAsnIPs}
                      className={hasCloud ? "bg-amber-500/80" : "bg-sky-600/75"}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="mb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Server fingerprints
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Spread marks multi-ASN/country banners; width is IP share.
            </p>
          </div>
          <div className="space-y-3">
            {servers.map((item) => {
              const multiScope = item.asns > 1 || item.countries > 1;
              return (
                <button
                  key={item.fingerprint}
                  type="button"
                  onClick={() => {
                    onSelectServer(item.fingerprint);
                  }}
                  className="group block w-full rounded-lg p-1.5 text-left transition hover:bg-white/90"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-medium text-slate-800">
                      {item.fingerprint}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-600">
                      {item.totalIPs} IPs
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>{item.totalHosts} hosts</span>
                    {multiScope ? (
                      <span className="text-indigo-700">
                        {item.asns} ASNs · {item.countries} countries
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5">
                    <ThinBar
                      value={item.totalIPs}
                      max={maxServerIPs}
                      className={
                        multiScope ? "bg-indigo-500/75" : "bg-slate-500/70"
                      }
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="mb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Infrastructure providers
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Raw provider strings; width is IP share.
            </p>
          </div>
          <div className="space-y-3">
            {providers.map((item) => (
              <div key={item.provider} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-sm font-medium text-slate-700">
                    {item.provider}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-slate-500">
                    {item.totalIPs} IPs
                  </span>
                </div>
                <ThinBar
                  value={item.totalIPs}
                  max={maxProviderIPs}
                  className="bg-slate-400/85"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
