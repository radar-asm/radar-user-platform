import { OrganizationDTO } from '@/app/types';
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { HostAsset } from '@/components/(platform)/dashboard/utils';
import { apiUrl } from '@/helpers/dictionary';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { ReactElement } from 'react';

export const dynamic = 'force-dynamic';

async function getMyOrganizations(
  token?: string
): Promise<OrganizationDTO[]> {
  if (!token) {
    throw new Error('Missing auth_token cookie');
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const url = `${baseUrl}/api/organization`;

  console.log('[ORGANIZATIONS] Request URL:', url);

  const response = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      // 👈 AQUÍ ESTABA EL DETALLE: Pasamos la cookie explícitamente para que el proxy la reciba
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

  const data = JSON.parse(responseText);

  return Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
}

async function getDeltaDashboardData(
  scanId: number,
  rootDomain: string,
  token: string
) {
  const emptyResponse = {
    scanId: 0,
    targetRoot: rootDomain,
    previousAssetsCount: 0,
    hosts: [] as HostAsset[],
    history: [],
    deltaDetails: [],
  };

  if (!scanId || !rootDomain || !token) {
    return emptyResponse;
  }

  try {
    const scanResponse = await fetch(
      `${apiUrl}/api/scan?scanId=${scanId}`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (scanResponse.status === 401 || scanResponse.status === 403) {
      return {
        ...emptyResponse,
        isPremiumLocked: true,
      };
    }

    if (!scanResponse.ok) {
      throw new Error(`Error fetching scan: ${scanResponse.status}`);
    }

    const responseBody = await scanResponse.json();
    const latestScan = responseBody?.data ?? responseBody;

    const historicResponse = await fetch(
      `${apiUrl}/api/delta/historic?domain=${encodeURIComponent(rootDomain)}`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const historicDelta = historicResponse.ok
      ? await historicResponse.json()
      : { data: [] };

    const detailsResponse = await fetch(`${apiUrl}/api/delta`, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        currentScanId: scanId,
      }),
    });

    const details = detailsResponse.ok
      ? await detailsResponse.json()
      : { data: [] };

    let normalizedHostsData: HostAsset[] = [];

    if (Array.isArray(latestScan)) {
      normalizedHostsData = latestScan;
    } else if (Array.isArray(latestScan?.hosts)) {
      normalizedHostsData = latestScan.hosts;
    }

    return {
      scanId,
      targetRoot: rootDomain,
      previousAssetsCount: latestScan?.previousAssetsCount ?? 0,
      hosts: normalizedHostsData,
      pagination: latestScan?.pagination,
      filters: latestScan?.filters,
      history: historicDelta?.data ?? [],
      deltaDetails: details?.data ?? [],
      isPremiumLocked: historicResponse.status === 403,
    };

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return emptyResponse;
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

  const organizations = await getMyOrganizations(token);

  if (!orgId) {
    if (organizations.length > 0 && organizations[0]) {
      redirect(`/dashboard/${organizations[0].organization_id}`);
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
        />
      </DashboardClientComponent>
    );
  }

  const numericOrgId = Number(orgId);

  const currentOrg = organizations.find(
    (org) => Number(org.organization_id) === numericOrgId
  );

  if (!currentOrg) {
    console.error('[DASHBOARD] Organization not found:', {
      requestedOrgId: numericOrgId,
      availableOrganizations: organizations.map(org => org.organization_id),
    });

    notFound();
  }

  const scanIdToFetch = Number(currentOrg.last_scan_id ?? 0);
  const rootDomain = currentOrg.root_domain;

  const initialHosts = await getDeltaDashboardData(
    scanIdToFetch,
    rootDomain,
    token ?? ''
  );

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer
        initialHosts={initialHosts}
      />
    </DashboardClientComponent>
  );
}