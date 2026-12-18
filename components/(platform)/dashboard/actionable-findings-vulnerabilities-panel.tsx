import { Badge } from "@/components/ui/badge";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import {
  EmptyFindingsState,
  FindingsPanel,
} from "./actionable-findings-ui";

function VulnerabilityRow({
  vulnerability,
}: {
  vulnerability: ActionableFindingsResponse["cves"][number];
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-mono text-xs font-semibold text-slate-800">
          {vulnerability.cveId}
        </p>
        <p className="text-[11px] text-slate-400">
          {String(vulnerability.affectedSubdomains)} affected subdomains
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {vulnerability.score !== null ? (
          <span className="font-mono text-xs text-slate-600">
            {vulnerability.score.toFixed(1)}
          </span>
        ) : null}
        <Badge
          variant="outline"
          className="border-slate-200 bg-slate-50 text-slate-700"
        >
          {vulnerability.severity}
        </Badge>
      </div>
    </div>
  );
}

export function VulnerabilitiesPanel({
  data,
}: {
  data: ActionableFindingsResponse;
}) {
  return (
    <FindingsPanel
      title="Vulnerabilities"
      count={data.summary.uniqueCvesTotal}
    >
      {data.cves.length === 0 ? (
        <EmptyFindingsState
          label="No CVEs identified in the latest completed scan."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.cves.map((vulnerability) => (
            <VulnerabilityRow
              key={vulnerability.cveId}
              vulnerability={vulnerability}
            />
          ))}
        </div>
      )}
    </FindingsPanel>
  );
}
