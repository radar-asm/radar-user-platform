"use client";

import { useActionableFindings } from "@/hooks/useActionableFindings";
import { memo } from "react";
import { ActionableFindingsOverview } from "./actionable-findings-overview";
import { ActionableFindingsSkeleton } from "./actionable-findings-skeleton";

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
          <p role="alert" className="mt-2 text-xs text-rose-600">
            {findings.error}
          </p>
        </section>
      );
    }

    if (findings.data === null) return null;

    return (
      <section className="space-y-3">
        <ActionableFindingsOverview
          data={findings.data}
          onPageChange={findings.changePage}
        />
      </section>
    );
  },
);
