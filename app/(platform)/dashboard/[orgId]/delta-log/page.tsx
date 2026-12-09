import { Badge } from "@/components/ui/badge";

import type { PageProps } from "@/app/types";
import { DeltaScanIdParamSchema } from "@/lib/delta/contracts";
import { OrganizationIdParamSchema } from "@/lib/organizations/contracts";
import type { DeltaPageData } from "./data";
import { getDeltaDashboardData } from "./data";

import { Suspense } from "react";

import { DashboardClientComponent } from "@/components/(platform)/dashboard/container";
import { DeltaDetails } from "@/components/(platform)/delta-log/deltaHistoricsChanges";
import { DeltaLogSkeleton } from "@/components/ui/DeltaLogSkeleton";
import dynamic from "next/dynamic";

const TopDeltaDashboardComponent = dynamic(
  () => import("@/components/(platform)/delta-log/deltalogComponents"),
  {
    loading: () => (
      <div className="h-64 w-full animate-pulse bg-zinc-900/50 rounded-none" />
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
      <div className="h-96 w-full animate-pulse bg-zinc-900/50 rounded-none" />
    ),
  },
);

function PremiumUpgradeNotice() {
  return (
    <div className="relative flex min-h-[400px] w-full flex-col items-center justify-center overflow-hidden rounded-none border border-zinc-800 bg-zinc-950 p-8 text-white">
      <div className="absolute inset-0 bg-zinc-950/75" aria-hidden="true" />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <Badge
          variant="outline"
          className="text-[10px] font-mono tracking-wider text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/10"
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
  deltaDetails: [],
  isPremiumLocked: false,
  isError: true,
  isEmpty: false,
};

async function getDeltaPageData(
  params: DeltaPageProps["params"],
  searchParams: DeltaPageProps["searchParams"],
): Promise<DeltaPageData> {
  const parsedOrgId = OrganizationIdParamSchema.safeParse((await params).orgId);
  if (!parsedOrgId.success) return invalidPageData;

  const rawScanId = (await searchParams)["targetId"];
  if (rawScanId === undefined) {
    return getDeltaDashboardData(parsedOrgId.data);
  }

  const parsedScanId = DeltaScanIdParamSchema.safeParse(rawScanId);
  if (parsedScanId.success) {
    return getDeltaDashboardData(parsedOrgId.data, parsedScanId.data);
  }

  return invalidPageData;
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
    deltaDetails,
    isPremiumLocked,
    isError,
    isEmpty,
  } = data;

  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center text-white p-4">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="text-zinc-400 text-sm mt-1">
          Unable to fetch latest security infrastructure intelligence.
        </p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center p-8 text-center">
        <h2 className="text-xl font-bold">No scan data yet</h2>
        <p className="mt-1 max-w-md text-sm text-zinc-400">
          Run your first scan to see the changes between scans here.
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
              scanId={activeScanId ? String(activeScanId) : undefined}
            />
            <DeltaDetails data={deltaDetails} />
          </>
        )}

        <DataTable
          data={hosts}
          loading={false}
          scanId={activeScanId}
          pagination={pagination}
          filterOptions={filters}
        />
      </DashboardClientComponent>
    </Suspense>
  );
}
