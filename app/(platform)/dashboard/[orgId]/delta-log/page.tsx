import type { PageProps } from "@/app/types";
import { DashboardClientComponent } from "@/components/(platform)/dashboard/container";
import { DeltaDetails } from "@/components/(platform)/delta-log/deltaHistoricsChanges";
import { DeltaInfrastructureSummaryCard } from "@/components/(platform)/delta-log/deltaInfrastructureSummary";
import { DeltaLogSkeleton } from "@/components/ui/DeltaLogSkeleton";
import {
  DeltaHistoryQuerySchema,
  DeltaScanIdParamSchema,
  type DeltaInfrastructureSummary,
} from "@/lib/delta/contracts";
import { OrganizationIdParamSchema } from "@/lib/organizations/contracts";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import type { DeltaPageData } from "./data";
import { getDeltaDashboardData } from "./data";

const TopDeltaDashboardComponent = dynamic(
  () => import("@/components/(platform)/delta-log/deltalogComponents"),
  {
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-none bg-zinc-900/50" />
    ),
    ssr: true,
  },
);

const DataTable = dynamic(
  () =>
    import("@/components/(platform)/dashboard/data-table/data-table").then(
      (mod) => mod.DataTable,
    ),
  {
    loading: () => (
      <div className="h-96 w-full animate-pulse rounded-none bg-zinc-900/50" />
    ),
  },
);

interface DeltaPageProps extends PageProps {
  params: Promise<{ orgId: string }>;
}

const invalidPageData: DeltaPageData = {
  hosts: [],
  history: [],
  historyMeta: null,
  summaryPeriod: "last_scan",
  summary: null,
  deltaDetails: [],
  isPremiumLocked: false,
  isError: true,
  isEmpty: false,
};

function firstSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function getDeltaPageData(
  params: DeltaPageProps["params"],
  searchParams: DeltaPageProps["searchParams"],
): Promise<DeltaPageData> {
  const parsedOrgId = OrganizationIdParamSchema.safeParse((await params).orgId);
  if (!parsedOrgId.success) return invalidPageData;

  const queryParams = await searchParams;
  const rawPeriod = firstSearchParam(queryParams["period"]) ?? "last_scan";
  const rawMonth = firstSearchParam(queryParams["month"]);
  const rawYear = firstSearchParam(queryParams["year"]);
  const historyQuery = DeltaHistoryQuerySchema.safeParse({
    period: rawPeriod,
    ...(rawMonth !== undefined ? { month: rawMonth } : {}),
    ...(rawYear !== undefined ? { year: rawYear } : {}),
  });
  if (!historyQuery.success) return invalidPageData;

  const rawScanId = firstSearchParam(queryParams["targetId"]);
  if (rawScanId === undefined) {
    return getDeltaDashboardData(
      parsedOrgId.data,
      undefined,
      historyQuery.data,
    );
  }

  const parsedScanId = DeltaScanIdParamSchema.safeParse(rawScanId);
  if (!parsedScanId.success) return invalidPageData;

  return getDeltaDashboardData(
    parsedOrgId.data,
    parsedScanId.data,
    historyQuery.data,
  );
}

const EMPTY_SUMMARY: DeltaInfrastructureSummary = {
  totalScans: 0,
  phase3Scans: 0,
  totalChanges: 0,
  topChanges: [],
  otherChanges: 0,
  otherPercentage: 0,
};

export default async function DeltaPage({
  params,
  searchParams,
}: DeltaPageProps) {
  const data = await getDeltaPageData(params, searchParams);

  const {
    hosts,
    scanId: activeScanId,
    pagination,
    filters,
    history,
    historyMeta,
    summaryPeriod,
    summary,
    deltaDetails,
    isError,
    isEmpty,
  } = data;

  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center p-4 text-white">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Unable to fetch latest security infrastructure intelligence.
        </p>
      </div>
    );
  }

  return (
    <Suspense fallback={<DeltaLogSkeleton />}>
      <DashboardClientComponent key={activeScanId ?? "latest"}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1.35fr)_26rem]">
          <TopDeltaDashboardComponent
            history={history}
            historyMeta={historyMeta}
            {...(activeScanId ? { scanId: String(activeScanId) } : {})}
          />

          <DeltaDetails data={deltaDetails} />
        </div>
        <DeltaInfrastructureSummaryCard
          summary={summary ?? EMPTY_SUMMARY}
          period={summaryPeriod}
        />
        {isEmpty ? (
          <div className="flex min-h-32 w-full flex-col items-center justify-center border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-sm font-semibold text-slate-800">
              No scan data yet
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Run your first scan to populate the historical changes.
            </p>
          </div>
        ) : (
          <>
            <DataTable
              data={hosts}
              loading={false}
              scanId={activeScanId}
              pagination={pagination}
              filterOptions={filters}
            />
          </>
        )}
      </DashboardClientComponent>
    </Suspense>
  );
}
