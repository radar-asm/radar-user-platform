import { RelevantChangesPanel } from "./actionable-findings-changes-panel";
import { ExposedServicesPanel } from "./actionable-findings-services-panel";
import type { ActionableFindingsPageChange } from "./actionable-findings-ui";
import { VulnerabilitiesPanel } from "./actionable-findings-vulnerabilities-panel";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";

interface MetricItem {
  label: string;
  value: number;
  tone: "critical" | "warning" | "neutral";
}

const TONE_CLASSES: Record<
  MetricItem["tone"],
  { card: string; value: string; label: string }
> = {
  critical: {
    card: "border-rose-200/90 bg-rose-50/40 ring-1 ring-inset ring-rose-100",
    value: "text-rose-700 text-3xl",
    label: "text-rose-700",
  },
  warning: {
    card: "border-amber-200/90 bg-amber-50/35 ring-1 ring-inset ring-amber-100",
    value: "text-amber-800 text-3xl",
    label: "text-amber-700",
  },
  neutral: {
    card: "border-slate-200/80 bg-slate-50/60",
    value: "text-slate-700 text-xl",
    label: "text-slate-400",
  },
};

function ActionableFindingsSummary({
  summary,
}: {
  summary: ActionableFindingsResponse["summary"];
}) {
  const metrics: MetricItem[] = [
    {
      label: "High-exposure subdomains",
      value: summary.exposedSubdomainsTotal,
      tone: "critical",
    },
    {
      label: "Unique CVEs",
      value: summary.uniqueCvesTotal,
      tone: "warning",
    },
    {
      label: "Relevant services",
      value: summary.exposedServicesTotal,
      tone: "neutral",
    },
    {
      label: "Relevant changes",
      value: summary.relevantChangesTotal,
      tone: "neutral",
    },
    {
      label: "IPs",
      value: summary.totalIps,
      tone: "neutral",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {metrics.map((metric) => {
        const styles = TONE_CLASSES[metric.tone];
        return (
          <div
            key={metric.label}
            className={`rounded-lg border p-4 ${styles.card}`}
          >
            <p
              className={`text-[11px] font-semibold uppercase tracking-wider ${styles.label}`}
            >
              {metric.label}
            </p>
            <p
              className={`mt-2 font-mono font-semibold tabular-nums ${styles.value}`}
            >
              {metric.value.toLocaleString()}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function ActionableFindingsOverview({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: ActionableFindingsPageChange;
}) {
  return (
    <div className="space-y-4">
      <ActionableFindingsSummary summary={data.summary} />
      <div className="grid gap-4 xl:grid-cols-2">
        <RelevantChangesPanel data={data} onPageChange={onPageChange} />

        <div className="space-y-4">
          <ExposedServicesPanel data={data} onPageChange={onPageChange} />
          <VulnerabilitiesPanel data={data} />
        </div>

        <div className="xl:col-span-2"></div>
      </div>
    </div>
  );
}
