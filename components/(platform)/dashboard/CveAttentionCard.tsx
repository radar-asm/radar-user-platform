"use client";

import type { VulnerabilityRecord } from "@/app/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, History } from "lucide-react";
import Link from "next/link";

interface CveAttentionCardProps {
  vulnerability: VulnerabilityRecord;
  affectedLabel: string;
  organizationId: string;
}

const severityStyles: Record<VulnerabilityRecord["severity"], string> = {
  CRITICAL: "border-red-500/30 bg-red-500/10 text-red-700",
  HIGH: "border-orange-500/30 bg-orange-500/10 text-orange-700",
  MEDIUM: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  LOW: "border-sky-500/30 bg-sky-500/10 text-sky-700",
  UNKNOWN: "border-slate-300 bg-slate-100 text-slate-600",
};

function getTitle(description: string, cveId: string): string {
  const firstSentence = description.split(/(?<=[.!?])\s+/u)[0]?.trim() ?? "";
  return firstSentence.length > 0
    ? firstSentence
    : `Reported vulnerability: ${cveId}`;
}

export function CveAttentionCard({
  vulnerability,
  affectedLabel,
  organizationId,
}: CveAttentionCardProps) {
  return (
    <Card className="border-red-500/30 bg-red-50/40 shadow-none">
      <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={severityStyles[vulnerability.severity]}
            >
              {vulnerability.severity}
            </Badge>
            <span className="font-mono text-xs font-semibold text-slate-600">
              {vulnerability.cve_id}
            </span>
            {vulnerability.score !== null && (
              <span className="text-xs tabular-nums text-slate-500">
                CVSS {vulnerability.score.toFixed(1)}
              </span>
            )}
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            {getTitle(vulnerability.description, vulnerability.cve_id)}
          </h3>
          <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
            {vulnerability.description ||
              "No description supplied by the vulnerability source."}
          </p>
          <p className="text-xs text-slate-500">
            Affected:{" "}
            <span className="font-medium text-slate-700">{affectedLabel}</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href={`/dashboard/${organizationId}/delta-log`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <History className="size-3.5" />
            Scan History Deltas
          </Link>
          <a
            href={`https://nvd.nist.gov/vuln/detail/${encodeURIComponent(vulnerability.cve_id)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <ExternalLink className="size-3.5" />
            View on NVD
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
