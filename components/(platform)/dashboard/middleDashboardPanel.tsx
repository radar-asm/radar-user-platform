import type { VulnerabilityRecord } from "@/app/types";
import { Card } from "@/components/ui/card";
import { CveAttentionCard } from "./CveAttentionCard";

export interface AttentionCve {
  vulnerability: VulnerabilityRecord;
  affectedLabel: string;
}

interface MiddleDashboardPanelProps {
  cves: AttentionCve[] | null;
  organizationId: string;
}

function PanelMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function PanelBody({ cves, organizationId }: MiddleDashboardPanelProps) {
  if (cves === null) {
    return (
      <PanelMessage
        title="Unable to load CVEs"
        description="The vulnerability data could not be loaded. Refresh the page to try again."
      />
    );
  }

  if (cves.length === 0) {
    return (
      <PanelMessage
        title="No CVEs to review"
        description="No known CVEs were found for the software detected in this organization."
      />
    );
  }

  return (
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
  );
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

      <PanelBody cves={cves} organizationId={organizationId} />
    </Card>
  );
}
