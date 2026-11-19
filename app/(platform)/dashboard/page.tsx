import { InitialHosts, OrganizationDTO } from '@/app/types';
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { apiUrl } from '@/helpers/dictionary';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ReactElement } from 'react';

export const dynamic = 'force-dynamic';

const EMPTY_HOSTS: InitialHosts = {
  scanId: 0,
  targetRoot: '',
  previousAssetsCount: 0,
  hosts: [],
};

console.log("[DASHBOARD PUBLIC URL:]", apiUrl)
async function getMyOrganizations(
  token: string | undefined
): Promise<OrganizationDTO[]> {
  if (!token) return [];

  try {
    const response = await fetch(`${apiUrl}/api/my-organizations`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('[DASHBOARD] Failed to fetch organizations:', response.status);
      return [];
    }

    const data = await response.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  } catch (error) {
    console.error('[DASHBOARD] Error fetching organizations:', error);
    return [];
  }
}

export default async function DashboardPage(): Promise<ReactElement> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const organizations = await getMyOrganizations(token);

  // Redirección inmediata a la primera organización del usuario
  const firstOrgId = organizations[0]?.organization_id;
  if (firstOrgId) {
    redirect(`/dashboard/${firstOrgId}`);
  }

  // Si el usuario no tiene organizaciones, evitamos traer scans sueltos de /api/scan/last
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={EMPTY_HOSTS} />
    </DashboardClientComponent>
  );
}