"use client";

import type {
  DeltaHistoryPeriod,
  DeltaInfrastructureSummary,
} from "@/lib/delta/contracts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const CHART_COLORS = [
  "#0f766e",
  "#2563eb",
  "#d97706",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#65a30d",
  "#ea580c",
  "#475569",
  "#9333ea",
  "#94a3b8",
];

interface PieEntry {
  name: string;
  value: number;
  fill: string;
}

function buildPieData(summary: DeltaInfrastructureSummary): PieEntry[] {
  const categories = summary.topChanges.map((change) => ({
    name: change.label,
    value: change.count,
  }));
  if (summary.otherChanges > 0) {
    categories.push({ name: "Other", value: summary.otherChanges });
  }

  return categories.map((entry, index) => ({
    ...entry,
    fill: CHART_COLORS[index % CHART_COLORS.length] ?? "#64748b",
  }));
}

function SummaryMetric({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-0">
      <p className="text-2xl font-semibold tabular-nums text-slate-900">
        {value.toLocaleString("en-US")}
      </p>
      <p className="mt-1 text-[11px] text-slate-500">{label}</p>
    </div>
  );
}

function SummaryMetrics({ summary }: { summary: DeltaInfrastructureSummary }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <SummaryMetric value={summary.totalScans} label="Completed scans" />
      <SummaryMetric value={summary.phase3Scans} label="Phase 3 scans" />
      <SummaryMetric value={summary.totalChanges} label="Detected changes" />
    </div>
  );
}

function SummaryPieChart({ data }: { data: PieEntry[] }) {
  if (data.length === 0) {
    return (
      <div
        className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center text-xs text-slate-500"
        role="status"
      >
        No Delta changes have been recorded for this organization yet.
      </div>
    );
  }

  return (
    <div
      className="h-64 min-w-0 w-full"
      role="img"
      aria-label="Distribution of the most frequently detected infrastructure changes"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={48}
            outerRadius={88}
            paddingAngle={2}
            stroke="#ffffff"
            strokeWidth={2}
          />
          <Tooltip
            formatter={(value, name) => [value, name]}
            contentStyle={{
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Legend
            position="bottom"
            height={44}
            iconType="circle"
            wrapperStyle={{ fontSize: 10 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DeltaInfrastructureSummaryCard({
  summary,
  period,
}: {
  summary: DeltaInfrastructureSummary;
  period: DeltaHistoryPeriod;
}) {
  const chartData = buildPieData(summary);

  return (
    <Card
      className="w-full rounded-2xl border border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm"
    >
      <CardHeader className="border-b border-slate-100 px-6 pt-5 pb-4">
        <CardTitle
          className="text-xs font-semibold tracking-wider text-slate-700 uppercase"
        >
          Most Changes Across Your Infrastructure
        </CardTitle>
        <CardDescription className="text-xs text-slate-500">
          {period === "last_scan"
            ? "Summary for the latest completed scan."
            : period === "week"
              ? "Summary across completed scans in the last 7 days."
              : period === "month"
                ? "Summary across completed scans in the selected month."
                : "Summary across completed scans in the selected year."}
        </CardDescription>
      </CardHeader>
      <CardContent
        className="grid gap-5 px-6 pt-5 pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,1.1fr)] lg:items-center"
      >
        <SummaryMetrics summary={summary} />
        <SummaryPieChart data={chartData} />
      </CardContent>
    </Card>
  );
}
