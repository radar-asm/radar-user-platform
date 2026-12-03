import type { VulnerabilityRecord } from "@/app/types";
import { Card } from "@/components/ui/card";
import { CveAttentionCard } from "./CveAttentionCard";

export interface AttentionCve {
  vulnerability: VulnerabilityRecord;
  affectedLabel: string;
}

interface MiddleDashboardPanelProps {
  cves: AttentionCve[];
  organizationId: string;
}

export function MiddleDashboardPanel({
  cves,
  organizationId,
}: MiddleDashboardPanelProps) {
  return (
    <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Attention Required
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Notable findings from the latest scan, with supporting evidence and
            suggested next steps.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {cves.map((cve) => (
          <CveAttentionCard
            key={cve.vulnerability.cve_id}
            vulnerability={cve.vulnerability}
            affectedLabel={cve.affectedLabel}
            organizationId={organizationId}
          />
        ))}
      </div>
    </Card>
  );
}
