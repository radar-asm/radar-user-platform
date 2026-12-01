import { Badge } from '@/components/ui/badge';
import { apiUrl } from '@/helpers/dictionary';
import { cookies } from "next/headers";
import Link from "next/link";

import type { PageProps, ScanFilterOptions, ScanPagination } from "@/app/types";
import type { DeltaDetailItem, DeltaHistoryItem } from "@/lib/delta/contracts";
import {
  DeltaDetailsRequestSchema,
  DeltaDetailsResponseSchema,
  DeltaHistoricResponseSchema,
  DeltaScanIdParamSchema,
} from "@/lib/delta/contracts";
import { OrganizationDomainSchema } from "@/lib/organizations/contracts";

import { Suspense } from "react";

import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { HostAsset } from '@/components/(platform)/dashboard/utils';
import { DeltaDetails } from '@/components/(platform)/delta-log/deltaHistoricsChanges';
import { DeltaLogSkeleton } from '@/components/ui/DeltaLogSkeleton';
import dynamic from "next/dynamic";



interface DeltaPageData {
  hosts: HostAsset[];
  scanId?: number;
  pagination?: ScanPagination;
  filters?: ScanFilterOptions;
  history: DeltaHistoryItem[];
  deltaDetails: DeltaDetailItem[];
  isPremiumLocked: boolean;
  isError: boolean;
}

async function getDeltaDashboardData(scanId?: number): Promise<DeltaPageData> {
  console.log("[DELTA PAGE] Fetching delta dashboard data for scanId:", scanId);
  const emptyData: DeltaPageData = {
    hosts: [],
    history: [],
    deltaDetails: [],
    isPremiumLocked: false,
    isError: false,
  };

  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return { ...emptyData, isError: true };

  try {
    const scanUrl = scanId
      ? `${apiUrl}/api/scan?scanId=${scanId}`
      : `${apiUrl}/api/scan/last`;

    const scanResponse = await fetch(scanUrl, {
      cache: scanId !== undefined ? "force-cache" : "no-store",
      ...(scanId !== undefined ? { next: { revalidate: 60 } } : {}),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (scanResponse.status === 401 || scanResponse.status === 403) {
      return { ...emptyData, isPremiumLocked: true };
    }
    if (!scanResponse.ok) {
      throw new Error(`Scan data request failed with status ${scanResponse.status}`);
    }

    // The scan endpoint is intentionally not changed or exercised by this Zod boundary work.
    const responseBody = await scanResponse.json();
    const latestScan = responseBody?.data ?? responseBody;
    const activeScanId = scanId ?? Number(latestScan?.scanId);

    const firstHost = Array.isArray(latestScan)
      ? latestScan[0]?.host
      : latestScan?.hosts?.[0]?.host;
    const parsedDomain = OrganizationDomainSchema.safeParse(firstHost);
    if (!parsedDomain.success) {
      throw new Error("The scan response did not contain a valid domain for delta history.");
    }

    const historicResponse = await fetch(
      `${apiUrl}/api/delta/historic?domain=${encodeURIComponent(parsedDomain.data)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "force-cache",
        next: { revalidate: 60 },
      },
    );

    const hosts: HostAsset[] = Array.isArray(latestScan)
      ? latestScan
      : Array.isArray(latestScan?.hosts)
        ? latestScan.hosts
        : [];

    if (historicResponse.status === 403) {
      return {
        ...emptyData,
        hosts,
        scanId: activeScanId,
        pagination: latestScan?.pagination,
        filters: latestScan?.filters,
        isPremiumLocked: true,
      };
    }
    if (!historicResponse.ok) {
      throw new Error(`Historic delta request failed with status ${historicResponse.status}`);
    }

    const historicPayload: unknown = await historicResponse.json().catch(() => null);
    const parsedHistory = DeltaHistoricResponseSchema.safeParse(historicPayload);
    if (!parsedHistory.success) {
      console.error("[DELTA] Invalid historic response contract:", parsedHistory.error.issues);
      throw new Error("The historic delta response does not match the expected contract.");
    }

    const parsedRequest = DeltaDetailsRequestSchema.safeParse({ currentScanId: activeScanId });
    if (!parsedRequest.success) {
      console.error("[DELTA] Invalid details request contract:", parsedRequest.error.issues);
      throw new Error("The scan ID does not match the delta request contract.");
    }

    const detailsResponse = await fetch(`${apiUrl}/api/delta`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedRequest.data),
      cache: "no-store",
    });

    if (detailsResponse.status === 403) {
      return {
        ...emptyData,
        hosts,
        scanId: activeScanId,
        pagination: latestScan?.pagination,
        filters: latestScan?.filters,
        history: parsedHistory.data.data,
        isPremiumLocked: true,
      };
    }
    if (!detailsResponse.ok) {
      throw new Error(`Delta details request failed with status ${detailsResponse.status}`);
    }

    const detailsPayload: unknown = await detailsResponse.json().catch(() => null);
    const parsedDetails = DeltaDetailsResponseSchema.safeParse(detailsPayload);
    if (!parsedDetails.success) {
      console.error("[DELTA] Invalid details response contract:", parsedDetails.error.issues);
      throw new Error("The delta details response does not match the expected contract.");
    }

    return {
      ...emptyData,
      hosts,
      scanId: activeScanId,
      pagination: latestScan?.pagination,
      filters: latestScan?.filters,
      history: parsedHistory.data.data,
      deltaDetails: parsedDetails.data.data,
    };
  } catch (error) {
    console.error("[DELTA PAGE] Failed to load delta data:", error);
    return { ...emptyData, isError: true };
  }
}


const TopDeltaDashboardComponent = dynamic(
  () => import("@/components/(platform)/delta-log/deltalogComponents"),
  {
    loading: () => <div className="h-64 w-full animate-pulse bg-zinc-900/50 rounded-none" />,
    ssr: true
  }
);

const DataTable = dynamic(
  () => import("@/components/(platform)/dashboard/data-table").then((mod) => mod.DataTable),
  {
    loading: () => <div className="h-96 w-full animate-pulse bg-zinc-900/50 rounded-none" />,
  }
);


export default async function DeltaPage({ searchParams }: PageProps) {

  const resolvedParams = await searchParams;
  const rawScanId = resolvedParams.targetId;
  console.log("[DELTA PAGE] Received searchParams:", resolvedParams, "rawScanId:", rawScanId);
  const parsedScanId = rawScanId === undefined
    ? undefined
    : DeltaScanIdParamSchema.safeParse(rawScanId);
  const hasInvalidScanId = parsedScanId !== undefined && !parsedScanId.success;

  const invalidScanData: DeltaPageData = {
    hosts: [],
    history: [],
    deltaDetails: [],
    isPremiumLocked: false,
    isError: true,
  };
  const data: DeltaPageData = hasInvalidScanId
    ? invalidScanData
    : await getDeltaDashboardData(parsedScanId?.success ? parsedScanId.data : undefined);

  const {
    hosts,
    scanId: activeScanId,
    pagination,
    filters,
    history,
    deltaDetails,
    isPremiumLocked,
    isError,
  } = data;


  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center text-white p-4">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="text-zinc-400 text-sm mt-1">Unable to fetch latest security infrastructure intelligence.</p>
      </div>
    );
  }

  return (
    <Suspense fallback={
      <DeltaLogSkeleton />
    }>
      <DashboardClientComponent key={activeScanId ?? "latest"}>
        {
          isPremiumLocked ? (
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
                <Link
                  href="/pricing"
                  className="mt-6 inline-flex items-center justify-center rounded bg-yellow-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-yellow-600"
                >
                  Upgrade Now
                </Link>
              </div>
            </div>
          ) : (
            <>
              <TopDeltaDashboardComponent history={history} scanId={activeScanId ? String(activeScanId) : undefined} />
              <DeltaDetails data={deltaDetails} />
            </>
          )}

        <DataTable data={hosts} loading={false} scanId={activeScanId} pagination={pagination} filterOptions={filters} />
      </DashboardClientComponent>
    </Suspense>
  );
}
