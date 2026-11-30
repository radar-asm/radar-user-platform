import { InitialHosts, MyOrganizationScan, OrganizationDTO } from "@/app/types";
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { HostAsset } from '@/components/(platform)/dashboard/utils';
import { TENANT_TYPES, apiUrl } from '@/helpers/dictionary';
import { verifySessionToken } from "@/lib/auth/session";
import type { DeltaDetailItem, DeltaHistoryItem } from "@/lib/delta/contracts";
import {
  DeltaDetailsRequestSchema,
  DeltaDetailsResponseSchema,
  DeltaHistoricResponseSchema,
} from "@/lib/delta/contracts";
import { OrganizationDomainSchema, OrganizationIdParamSchema, OrganizationListResponseSchema } from "@/lib/organizations/contracts";
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { ReactElement } from 'react';

export const dynamic = 'force-dynamic';


async function getTenantTypeFromToken(token?: string): Promise<string | undefined> {
  if (!token) return undefined;

  const claims = await verifySessionToken(token);
  return claims?.tenant_type;
}

async function getAuditorScans(token?: string): Promise<MyOrganizationScan[]> {
  if (!token) return [];

  try {
    const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) return [];

    const result = await response.json();
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result)) return result;
    return [];
  } catch (error) {
    console.error('[DASHBOARD] Error fetching auditor scans:', error);
    return [];
  }
}

async function getMyOrganizations(
  token?: string
): Promise<OrganizationDTO[]> {
  if (!token) {
    throw new Error('Missing auth_token cookie');
  }

  const url = `${apiUrl}/api/my-organizations`;

  console.log('[ORGANIZATIONS] Request URL:', url);

  const response = await fetch(url, {
    method: 'GET',
    cache: "force-cache",
    next: { revalidate: 60 },
    headers: {
      Authorization: `Bearer ${token}`,
      Cookie: `auth_token=${token}`,
    },
  });

  const responseText = await response.text();

  console.log('[ORGANIZATIONS] Response:', {
    status: response.status,
    ok: response.ok,
    body: responseText,
  });

  if (!response.ok) {
    throw new Error(
      `Organizations API failed: ${response.status} - ${responseText}`
    );
  }

  const data: unknown = JSON.parse(responseText);
  const parsed = OrganizationListResponseSchema.safeParse(data);

  if (!parsed.success) {
    console.error("[ORGANIZATIONS] Invalid response DTO:", parsed.error.issues);
    throw new Error("Invalid organizations response");
  }

  return parsed.data.data;
}

type DashboardDeltaData = InitialHosts & {
  history: DeltaHistoryItem[];
  deltaDetails: DeltaDetailItem[];
  isPremiumLocked?: boolean;
  isError?: boolean;
};

async function getDeltaDashboardData(
  scanId: number,
  rootDomain: string,
  token: string
): Promise<DashboardDeltaData> {
  const emptyResponse: DashboardDeltaData = {
    scanId: 0,
    targetRoot: rootDomain,
    previousAssetsCount: 0,
    hosts: [],
    summary: null,
    history: [],
    deltaDetails: [],
  };

  if (!scanId || !rootDomain || !token) {
    return emptyResponse;
  }

  const parsedDomain = OrganizationDomainSchema.safeParse(rootDomain);
  if (!parsedDomain.success) {
    console.error("[DASHBOARD] Invalid domain for delta history:", parsedDomain.error.issues);
    return { ...emptyResponse, isError: true };
  }

  try {
    const scanResponse = await fetch(
      `${apiUrl}/api/scan?scanId=${scanId}`,
      {
        method: "GET",
        cache: "force-cache",
        next: { revalidate: 60 },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (scanResponse.status === 401 || scanResponse.status === 403) {
      return {
        ...emptyResponse,
        isPremiumLocked: true,
      };
    }
    if (scanResponse.status === 404) {
      return {
        ...emptyResponse,
        isPremiumLocked: false,
      };
    }
    if (!scanResponse.ok) {
      throw new Error(`Scan data request failed with status ${scanResponse.status}`);
    }

    // The scan endpoint is intentionally not changed or exercised by this Zod boundary work.
    const responseBody = await scanResponse.json();
    const latestScan = responseBody?.data ?? responseBody;

    console.log("[PARSE DOMAIN] Latest scan data:", responseBody);
    const historicResponse = await fetch(
      `${apiUrl}/api/delta/historic?domain=${encodeURIComponent(parsedDomain.data)}`,
      {
        method: "GET",
        cache: "force-cache",
        next: { revalidate: 60 },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (historicResponse.status === 403) {
      return {
        ...emptyResponse,
        scanId,
        targetRoot: rootDomain,
        previousAssetsCount: latestScan?.previousAssetsCount ?? 0,
        hosts: Array.isArray(latestScan) ? latestScan : Array.isArray(latestScan?.hosts) ? latestScan.hosts : [],
        summary: latestScan?.summary ?? null,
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
      console.error("[DASHBOARD] Invalid historic delta response:", parsedHistory.error.issues);
      throw new Error("The historic delta response does not match the expected contract.");
    }

    const parsedRequest = DeltaDetailsRequestSchema.safeParse({ currentScanId: scanId });
    if (!parsedRequest.success) {
      console.error("[DASHBOARD] Invalid delta details request:", parsedRequest.error.issues);
      throw new Error("The scan ID does not match the delta request contract.");
    }

    const detailsResponse = await fetch(`${apiUrl}/api/delta`, {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedRequest.data),
    });
    console.log("[DASHBOARD] Delta details response status:", detailsResponse);
    if (detailsResponse.status === 403 || detailsResponse.status === 404) {
      return {
        ...emptyResponse,
        scanId,
        targetRoot: rootDomain,
        previousAssetsCount: latestScan?.previousAssetsCount ?? 0,
        hosts: Array.isArray(latestScan) ? latestScan : Array.isArray(latestScan?.hosts) ? latestScan.hosts : [],
        summary: latestScan?.summary ?? null,
        pagination: latestScan?.pagination,
        filters: latestScan?.filters,
        history: parsedHistory.data.data,
        isPremiumLocked: true,
      };
    }
    if (!detailsResponse.ok) {
      console.log("[DASHBOARD] Delta details response payload:", detailsResponse);
      throw new Error(`Delta details request failed with status ${detailsResponse.status}`);
    }

    const detailsPayload: unknown = await detailsResponse.json().catch(() => null);
    const parsedDetails = DeltaDetailsResponseSchema.safeParse(detailsPayload);
    if (!parsedDetails.success) {
      console.error("[DASHBOARD] Invalid delta details response:", parsedDetails.error.issues);
      throw new Error("The delta details response does not match the expected contract.");
    }

    const normalizedHostsData: HostAsset[] = Array.isArray(latestScan)
      ? latestScan
      : Array.isArray(latestScan?.hosts)
        ? latestScan.hosts
        : [];

    return {
      scanId,
      targetRoot: rootDomain,
      previousAssetsCount: latestScan?.previousAssetsCount ?? 0,
      hosts: normalizedHostsData,
      summary: latestScan?.summary ?? null,
      pagination: latestScan?.pagination,
      filters: latestScan?.filters,
      history: parsedHistory.data.data,
      deltaDetails: parsedDetails.data.data,
      isPremiumLocked: false,
    };
  } catch (error) {
    console.error("[DASHBOARD] Error fetching delta data:", error);
    return { ...emptyResponse, isError: true };
  }
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ orgId?: string }>;
}): Promise<ReactElement> {

  const { orgId } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  const tenantType = await getTenantTypeFromToken(token);
  const isAuditor = tenantType === TENANT_TYPES.MSSP_AUDITOR;

  const organizations = await getMyOrganizations(token);
  const auditorScans = isAuditor ? await getAuditorScans(token) : [];

  // Si no hay orgId en la ruta, redirigimos a la primera org propia o al último target auditado
  if (!orgId) {
    if (organizations.length > 0 && organizations[0]) {
      redirect(`/dashboard/${organizations[0].organization_id}`);
    }

    if (isAuditor && auditorScans.length > 0) {
      const lastScan = auditorScans[auditorScans.length - 1];
      // Ajustá el ID si tu objeto de auditor trae organization_id o scanId
      const targetId = (lastScan as { organization_id?: number | string }).organization_id ?? lastScan?.scanId;
      redirect(`/dashboard/${targetId}`);
    }

    return (
      <DashboardClientComponent>
        <DashboardClientComponentContainer
          initialHosts={{
            scanId: 0,
            targetRoot: '',
            previousAssetsCount: 0,
            hosts: [],
          }}
          organizationId={0}
        />
      </DashboardClientComponent>
    );
  }

  const parsedOrgId = OrganizationIdParamSchema.safeParse(orgId);
  if (!parsedOrgId.success) {
    notFound();
  }
  const numericOrgId = parsedOrgId.data;

  const currentOrg = organizations.find(
    (org) => Number(org.organization_id) === numericOrgId
  );

  // Si es auditor y no pertenece como miembro a `currentOrg`, buscamos en sus scans auditados
  const auditorMatch = isAuditor && !currentOrg
    ? auditorScans.find((scan) => {
      const scanOrgId = (scan as { organizationId: number }).organizationId;
      return Number(scanOrgId ?? scan.scanId) === numericOrgId;
    })
    : undefined;

  console.log({ auditorMatch })

  if (!currentOrg && !auditorMatch) {
    console.error('[DASHBOARD] Organization not found:', {
      requestedOrgId: numericOrgId,
      availableOrganizations: organizations.map(org => org.organization_id),
      isAuditor,
    });

    notFound();
  }

  const scanIdToFetch = currentOrg
    ? Number(currentOrg.last_scan_id ?? 0)
    : Number(auditorMatch?.scanId ?? 0);

  console.log('[DASHBOARD] Fetching data for:', {
    orgId: numericOrgId,
    scanId: scanIdToFetch,
    rootDomain: currentOrg?.root_domain ?? auditorMatch?.targetRoot,
  });
  const rootDomain = currentOrg
    ? currentOrg.root_domain
    : (auditorMatch?.targetRoot ?? '');

  const initialHosts = await getDeltaDashboardData(
    scanIdToFetch,
    rootDomain,
    token ?? ''
  );

  if (initialHosts.isError) {
    return (
      <div role="alert" className="flex min-h-[400px] w-full flex-col items-center justify-center gap-2 p-8 text-center">
        <h2 className="text-lg font-semibold text-rose-600">Unable to load dashboard data</h2>
        <p className="text-sm text-slate-500">
          One or more backend responses did not match the expected data contract.
        </p>
      </div>
    );
  }

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer
        initialHosts={initialHosts}
        organizationId={numericOrgId}
      />
    </DashboardClientComponent>
  );
}