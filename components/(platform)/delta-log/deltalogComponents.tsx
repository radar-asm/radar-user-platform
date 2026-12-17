"use client";

import type { History } from "@/app/types";
import { GenerateReportButton } from "@/components/(platform)/PdfButton/PdfButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DeltaHistoryMeta } from "@/lib/delta/contracts";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ClientDeltaComponent } from "./deltaClientcomponent";
import { DeltaHistoryPeriodSelector } from "./deltaHistoryPeriodSelector";

function DeltaTimelineTooltip() {
  return (
    <Tooltip
      cursor={{ fill: "#f1f5f9", opacity: 0.7 }}
      contentStyle={{
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        color: "#1a1f26",
        fontSize: 12,
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
        fontFamily: "inherit",
      }}
      labelStyle={{ color: "#475569", marginBottom: 4, fontWeight: 600 }}
      formatter={(value, name) => [value, name]}
    />
  );
}

function DeltaTimelineAxes() {
  return (
    <>
      <XAxis
        dataKey="label"
        tickLine={false}
        axisLine={false}
        tickMargin={10}
        tick={{ fill: "#64748b", fontSize: 11, fontFamily: "inherit" }}
        tickFormatter={(value: string) => value.replace("Scan ", "#")}
      />
      <YAxis
        allowDecimals={false}
        tickLine={false}
        axisLine={false}
        tick={{ fill: "#64748b", fontSize: 11, fontFamily: "inherit" }}
        width={32}
      />
    </>
  );
}

function DeltaTimelineChart({ history }: { history: History[] }) {
  const chartData = history.map((scan) => ({
    ...scan,
    label: `Scan ${scan.id.toString()}`,
  }));

  return (
    <div
      className="h-[280px] w-full"
      role="img"
      aria-label="Chart of discovered, modified, and removed hosts by scan"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
          barGap={4}
          barCategoryGap="24%"
        >
          <CartesianGrid
            vertical={false}
            stroke="#e2e8f0"
            strokeDasharray="3 3"
          />
          <DeltaTimelineAxes />
          <DeltaTimelineTooltip />
          <Bar
            dataKey="added"
            name="Discovered"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="mutated"
            name="Modified"
            fill="#f59e0b"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="removed"
            name="Removed"
            fill="#ef4444"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function DeltaTimelineLegend() {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-600">
      <span className="inline-flex items-center gap-2">
        <span className="size-2 rounded-full bg-emerald-500" />
        Discovered
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="size-2 rounded-full bg-amber-500" />
        Modified
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="size-2 rounded-full bg-rose-500" />
        Removed
      </span>
    </div>
  );
}

function getHistoryPeriodInitialValues(meta: DeltaHistoryMeta | null): {
  initialMonth?: string;
  initialYear?: string;
} {
  const initialMonth =
    meta?.period === "month" ? meta.from?.slice(0, 7) : undefined;
  const initialYear =
    meta?.period === "year" ? meta.from?.slice(0, 4) : undefined;

  return {
    ...(initialMonth ? { initialMonth } : {}),
    ...(initialYear ? { initialYear } : {}),
  };
}

function formatHistoryRange(meta: DeltaHistoryMeta | null): string {
  if (!meta || meta.period === "last_scan") return "Latest completed scan";
  if (!meta.from || !meta.to) return "Selected period";
  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const from = formatter.format(new Date(meta.from));
  const to = formatter.format(new Date(new Date(meta.to).getTime() - 1));
  return `${from} – ${to}`;
}

export default function TopDeltaDashboardComponent({
  history,
  historyMeta,
  scanId,
}: {
  history: History[];
  historyMeta: DeltaHistoryMeta | null;
  scanId?: string;
}) {
  return (
    <div className="space-y-6">
      <Card className="w-full  rounded-2xl border border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm">
        <div className="space-y-1 pt-6  px-6">
          <CardTitle className="font-sans text-xs font-semibold tracking-wider text-slate-700 uppercase">
            Changes by Scan &bull; Metrics Timeline
          </CardTitle>
          <CardDescription className="font-sans text-xs text-slate-500">
            {formatHistoryRange(historyMeta)} · Select a scan to inspect its
            changes.
          </CardDescription>
        </div>
        <CardHeader className="flex flex-col gap-4 border-b border-slate-100 px-6 pt-5 pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <DeltaHistoryPeriodSelector
              initialPeriod={historyMeta?.period ?? "last_scan"}
              {...getHistoryPeriodInitialValues(historyMeta)}
            />
          </div>
          {scanId ? (
            <div className="shrink-0 self-start lg:self-end mb-1">
              <GenerateReportButton scanId={scanId} />
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-5 px-6 pt-4 pb-6">
          {history.length > 0 ? (
            <>
              <DeltaTimelineChart history={history} />
              <ClientDeltaComponent history={history} />
              <DeltaTimelineLegend />
            </>
          ) : (
            <div
              className="flex min-h-100 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center text-xs text-slate-500"
              role="status"
            >
              No completed scans were found in this time period.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
