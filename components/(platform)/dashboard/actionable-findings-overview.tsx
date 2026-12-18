import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import type { ActionableFindingsPageChange } from "./actionable-findings-ui";
import { ExposedServicesPanel } from "./actionable-findings-services-panel";
import {
  HighExposureSubdomainsPanel,
} from "./actionable-findings-subdomains-panel";
import { IpDistributionPanel } from "./actionable-findings-ip-panel";
import { RelevantChangesPanel } from "./actionable-findings-changes-panel";
import {
  VulnerabilitiesPanel,
} from "./actionable-findings-vulnerabilities-panel";

function ActionableFindingsSummary({
  summary,
}: {
  summary: ActionableFindingsResponse["summary"];
}) {
  const metrics = [
    {
      label: "High-exposure subdomains",
      value: summary.exposedSubdomainsTotal,
    },
    { label: "Relevant services", value: summary.exposedServicesTotal },
    { label: "Unique CVEs", value: summary.uniqueCvesTotal },
    { label: "IPs", value: summary.totalIps },
    { label: "Relevant changes", value: summary.relevantChangesTotal },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
          >
            {metric.label}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
            {String(metric.value)}
          </p>
        </div>
      ))}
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
        <HighExposureSubdomainsPanel data={data} onPageChange={onPageChange} />
        <ExposedServicesPanel data={data} onPageChange={onPageChange} />
        <VulnerabilitiesPanel data={data} />
        <IpDistributionPanel data={data} onPageChange={onPageChange} />
        <div className="xl:col-span-2">
          <RelevantChangesPanel data={data} onPageChange={onPageChange} />
        </div>
      </div>
    </div>
  );
}
