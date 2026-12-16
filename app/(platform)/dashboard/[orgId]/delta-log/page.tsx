import type { PageProps } from "@/app/types";
import { DashboardClientComponent } from "@/components/(platform)/dashboard/container";
import { DeltaDetails } from "@/components/(platform)/delta-log/deltaHistoricsChanges";
import { DeltaLogSkeleton } from "@/components/ui/DeltaLogSkeleton";
import { Badge } from "@/components/ui/badge";
import {
  DeltaHistoryQuerySchema,
  DeltaScanIdParamSchema,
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
    import("@/components/(platform)/dashboard/data-table").then(
      (mod) => mod.DataTable,
    ),
  {
    loading: () => (
      <div className="h-96 w-full animate-pulse rounded-none bg-zinc-900/50" />
    ),
  },
);

function PremiumUpgradeNotice() {
  return (
    <div
      className="relative flex min-h-[400px] w-full flex-col items-center justify-center overflow-hidden rounded-none border border-zinc-800 bg-zinc-950 p-8 text-white"
    >
      <div
        className="absolute inset-0 bg-zinc-950/75"
        aria-hidden="true"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <Badge
          variant="outline"
          className="border-amber-500/20 bg-amber-500/10 font-mono text-[10px] tracking-wider text-amber-400 hover:bg-amber-500/10"
        >
          ENTERPRISE FEATURE
        </Badge>
        <h2 className="mt-3 text-2xl font-bold text-yellow-400">
          Historics Delta requires a premium subscription
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          Please upgrade your plan to access this feature.
        </p>
      </div>
    </div>
  );
}

interface DeltaPageProps extends PageProps {
  params: Promise<{ orgId: string }>;
}

const invalidPageData: DeltaPageData = {
  hosts: [],
  history: [],
  historyMeta: null,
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
  const rawPeriod = firstSearchParam(queryParams["period"]) ?? "week";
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
    summary,
    deltaDetails,
    isPremiumLocked,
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
        {isPremiumLocked ? (
          <PremiumUpgradeNotice />
        ) : (
          <>
            <TopDeltaDashboardComponent
              history={history}
              historyMeta={historyMeta}
              summary={summary}
              {...(activeScanId ? { scanId: String(activeScanId) } : {})}
            />
            {isEmpty ? (
              <div
                className="flex min-h-32 w-full flex-col items-center justify-center border border-slate-200 bg-white p-6 text-center"
              >
                <h2 className="text-sm font-semibold text-slate-800">
                  No scan data yet
                </h2>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Run your first scan to populate the historical changes.
                </p>
              </div>
            ) : (
              <>
                <DeltaDetails data={deltaDetails} />
                <DataTable
                  data={hosts}
                  loading={false}
                  scanId={activeScanId}
                  pagination={pagination}
                  filterOptions={filters}
                />
              </>
            )}
          </>
        )}
      </DashboardClientComponent>
    </Suspense>
  );
}
