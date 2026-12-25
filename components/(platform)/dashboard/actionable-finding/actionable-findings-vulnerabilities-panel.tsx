import { Badge } from "@/components/ui/badge";

import Link from 'next/link';
import { EmptyFindingsState, FindingsPanel } from "./actionable-findings-ui";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";

type Severity = ActionableFindingsResponse["cves"][number]["severity"];

const SEVERITY_STYLES: Record<
  Severity,
  { cveText: string; badge: string; scoreText: string }
> = {
  CRITICAL: {
    cveText: "text-red-600",
    badge: "border-red-200 bg-red-50 text-red-700",
    scoreText: "text-red-700 font-semibold",
  },
  HIGH: {
    cveText: "text-orange-600",
    badge: "border-orange-200 bg-orange-50 text-orange-700",
    scoreText: "text-orange-700 font-semibold",
  },
  MEDIUM: {
    cveText: "text-amber-600",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    scoreText: "text-amber-700",
  },
  LOW: {
    cveText: "text-sky-600",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    scoreText: "text-sky-700",
  },
  UNKNOWN: {
    cveText: "text-slate-600",
    badge: "border-slate-200 bg-slate-50 text-slate-700",
    scoreText: "text-slate-600",
  },
};

function VulnerabilityRow({
  vulnerability,
}: {
  vulnerability: ActionableFindingsResponse["cves"][number];
}) {
  const styles = SEVERITY_STYLES[vulnerability.severity];

  return (
    <div className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className={`font-mono text-xs font-semibold ${styles.cveText}`}>
          {vulnerability.cveId}
        </p>
        <p className="text-[11px] text-slate-400">
          {String(vulnerability.affectedSubdomains)} affected subdomains
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {vulnerability.score !== null ? (
          <span className={`font-mono text-xs ${styles.scoreText}`}>
            {vulnerability.score.toFixed(1)}
          </span>
        ) : null}
        <Badge variant="outline" className={styles.badge}>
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
    <FindingsPanel title="Vulnerabilities" count={data.summary.uniqueCvesTotal}>

      {data.cves.length === 0 ? (
        <EmptyFindingsState label="No CVEs identified in the latest completed scan." />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-slate-100">
            {data.cves.map((vulnerability) => (

              <VulnerabilityRow
                key={vulnerability.cveId}
                vulnerability={vulnerability}
              />
            ))}
          </div>
          <Link href={`/dashboard/${data.organizationId}/cve-inventory`} prefetch className='text-sm text-blue-700 underline'>see full cve inventory...</Link>
        </div>
      )}
    </FindingsPanel>
  );
}
