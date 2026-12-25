import { ShieldCheck } from "lucide-react";
import type { InfrastructureMapResponse } from "../infrastructure-map/infrastructure-map-contracts";

type Summary = InfrastructureMapResponse["summary"];

function clampPct(value: number, total: number): number {
  if (total <= 0 || value <= 0) return 0;
  return Math.max(0, Math.min(100, (value / total) * 100));
}

export function InfrastructureMapSummary({ summary }: { summary: Summary }) {
  const totalIPs = summary.totalIPs;
  const enrichmentCoverage =
    totalIPs > 0 ? Math.round((summary.enrichedIPs / totalIPs) * 100) : 0;

  const nonCloudPct = clampPct(summary.nonCloudIPs, totalIPs);
  const cloudPct = clampPct(summary.cloudIPs, totalIPs);
  const unknownPct = clampPct(summary.unknownClassificationIPs, totalIPs);

  return (
    <div className="grid gap-3 lg:grid-cols-12">
      <section className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 lg:col-span-4">
        <div className="flex items-center justify-between gap-2 text-slate-500">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
            Enrichment coverage
          </span>
          <ShieldCheck className="size-4 text-emerald-600/80" />
        </div>
        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
          <span className="text-2xl font-semibold tracking-tight text-slate-800">
            {enrichmentCoverage}%
          </span>
          <span className="text-xs text-slate-500">
            {summary.enrichedIPs.toLocaleString()} / {totalIPs.toLocaleString()}{" "}
            IPs
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-emerald-600/75 transition-all"
            style={{
              width: `${clampPct(summary.enrichedIPs, totalIPs).toFixed(1)}%`,
            }}
          />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 lg:col-span-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              IP classification mix
            </h3>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Hosting {summary.hostingIPs.toLocaleString()} · Reverse proxy{" "}
              {summary.proxyIPs.toLocaleString()} · Direct{" "}
              {summary.directIPs.toLocaleString()}
            </p>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-xl font-semibold tracking-tight text-slate-800">
              {summary.nonCloudIPs.toLocaleString()}
            </span>
            <span className="ml-1.5 text-xs text-slate-500">
              non-cloud · {summary.cloudIPs.toLocaleString()} cloud
            </span>
          </div>
        </div>

        <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full bg-sky-600/75 transition-all"
            style={{ width: `${nonCloudPct.toFixed(1)}%` }}
          />
          <div
            className="h-full bg-amber-500/80 transition-all"
            style={{ width: `${cloudPct.toFixed(1)}%` }}
          />
          {summary.unknownClassificationIPs > 0 ? (
            <div
              className="h-full bg-slate-400 transition-all"
              style={{ width: `${unknownPct.toFixed(1)}%` }}
            />
          ) : null}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sky-600/75" />
            Non-cloud {summary.nonCloudIPs.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500/80" />
            Cloud {summary.cloudIPs.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <span className="size-2 rounded-full bg-slate-300" />
            Unknown {summary.unknownClassificationIPs.toLocaleString()}
          </span>
        </div>
      </section>
    </div>
  );
}
