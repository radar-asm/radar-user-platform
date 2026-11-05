import { apiUrl } from '@/helpers/dictionary';
import Link from "next/link";
import { cookies } from "next/headers";
import { Badge } from '@/components/ui/badge';
import { DashboardClientComponent } from '@/components/dashboard/container';
import { PageProps } from '@/app/types';
import { DeltaDetails } from '@/components/delta-log/deltaHistoricsChanges';
import { Suspense } from "react";
import { GenerateReportButton } from '../../../components/PdfButton/PdfButton';
import dynamic from "next/dynamic";
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion } from 'radix-ui';
import { AccordionItem } from '@/components/ui/accordion';
import { DeltaLogSkeleton } from '@/components/ui/DeltaLogSkeleton';
import type { HostAsset } from '@/components/dashboard/utils';


async function getDeltaDashboardData(scanId?: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  try {
    const scanUrl = scanId
      ? `${apiUrl}/api/scan?scanId=${scanId}`
      : `${apiUrl}/api/scan/last`;

    const res = await fetch(scanUrl, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });


    if (res.status === 401 || res.status === 403) {
      return { hosts: [], history: [], deltaDetails: [], isPremiumLocked: true };
    }

    if (!res.ok) {
      console.warn(`[Scan Fetch] Status: ${res.status}`);
      return { hosts: [], history: [], deltaDetails: [], isError: true };
    }

    const responseBody = await res.json();
    const latestScan = responseBody?.data ?? responseBody;

    const activeScanId = scanId ? scanId : latestScan?.scanId;
    if (!activeScanId) {
      return { hosts: [], history: [], deltaDetails: [] };
    }

    const domainParts = latestScan?.hosts?.[0]?.host?.split(".");
    const domain = domainParts?.slice().join(".");

    const deltaRes = await fetch(`${apiUrl}/api/delta/historic?domain=${domain}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      cache: "no-store",
    });
    const historicDelta = deltaRes.ok ? await deltaRes.json() : { data: [] };

    const detailsDeltaByScanId = await fetch(`${apiUrl}/api/delta`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ currentScanId: activeScanId }),
      cache: "no-store",
    });

    const details = detailsDeltaByScanId.ok ? await detailsDeltaByScanId.json() : { data: [] };


    let normalizedHostsData: HostAsset[] = [];
    if (Array.isArray(latestScan)) {
      normalizedHostsData = latestScan;
    } else if (latestScan?.hosts && Array.isArray(latestScan.hosts)) {
      normalizedHostsData = latestScan.hosts;
    }

    return {
      hosts: normalizedHostsData,
      scanId: activeScanId,
      pagination: latestScan?.pagination,
      filters: latestScan?.filters,
      history: historicDelta.data || [],
      deltaDetails: details.data || [],
      isPremiumLocked: deltaRes.status === 403 ? true : false,
    };

  } catch (error) {
    console.error("❌ Error crítico en Server Side Fetch:", error);
    return { hosts: [], history: [], deltaDetails: [], isError: true };
  }
}


const TopDeltaDashboardComponent = dynamic(
  () => import("@/components/delta-log/deltalogComponents"),
  {
    loading: () => <div className="h-64 w-full animate-pulse bg-zinc-900/50 rounded-none" />,
    ssr: true
  }
);

const DataTable = dynamic(
  () => import("@/components/dashboard/data-table").then((mod) => mod.DataTable),
  {
    loading: () => <div className="h-96 w-full animate-pulse bg-zinc-900/50 rounded-none" />,
  }
);


export default async function DeltaPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const scanId = resolvedParams.targetId as string | undefined;
  const { hosts, scanId: activeScanId, pagination, filters, history, deltaDetails, isPremiumLocked, isError } = await getDeltaDashboardData(scanId);


  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-zinc-950 text-white p-4">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="text-zinc-400 text-sm mt-1">Unable to fetch latest security infrastructure intelligence.</p>
      </div>
    );
  }

  return (
    <Suspense fallback={
      <DeltaLogSkeleton />
    }>
      <DashboardClientComponent key={scanId}>
        {isPremiumLocked ? (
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
            <TopDeltaDashboardComponent history={history} scanId={scanId} />
            <DeltaDetails data={deltaDetails} />
          </>
        )}

        <DataTable data={hosts} loading={false} scanId={activeScanId} pagination={pagination} filterOptions={filters} />
      </DashboardClientComponent>
    </Suspense>
  );
}
