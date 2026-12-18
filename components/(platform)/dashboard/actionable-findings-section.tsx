"use client";

import { memo } from "react";
import { ActionableFindingsOverview } from "./actionable-findings-overview";
import { ActionableFindingsSkeleton } from "./actionable-findings-skeleton";
import { useActionableFindings } from "./useActionableFindings";

export const ActionableFindingsSection = memo(
  function ActionableFindingsSection({
    organizationId,
    scanId,
    scanActive,
  }: {
    organizationId?: number | undefined;
    scanId: number | null;
    scanActive: boolean;
  }) {
    const findings = useActionableFindings({
      organizationId,
      scanId,
      scanActive,
    });

    if (scanActive || findings.loading) {
      return <ActionableFindingsSkeleton />;
    }

    if (organizationId === undefined) return null;

    if (findings.error !== null) {
      return (
        <section className="border border-slate-200 bg-white p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Actionable findings
          </h2>
          <p role="alert" className="mt-2 text-xs text-rose-600">
            {findings.error}
          </p>
        </section>
      );
    }

    if (findings.data === null) return null;

    return (
      <section className="space-y-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Actionable findings
          </h2>
          <p className="text-xs text-slate-400">
            Prioritized exposure and relevant changes from the latest completed
            scan.
          </p>
        </div>
        <ActionableFindingsOverview
          data={findings.data}
          onPageChange={findings.changePage}
        />
      </section>
    );
  },
);
