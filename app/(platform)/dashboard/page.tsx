import { InitialHosts, MyOrganizationScan, OrganizationDTO, User } from '@/app/types';
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { TENANT_TYPES, apiUrl } from '@/helpers/dictionary';
import { jwtVerify } from "jose";
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ReactElement, cache } from 'react';
export const dynamic = 'force-dynamic';

const EMPTY_HOSTS: InitialHosts = {
  scanId: 0,
  targetRoot: '',
  previousAssetsCount: 0,
  hosts: [],
};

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
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

// uso esta misma funcion en el layout
const getSessionAndAuditorScans = cache(async (): Promise<{
  initialUser: User | null;
  auditorOrganizationScans: MyOrganizationScan[];
}> => {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token || JWT_SECRET.length === 0) {
    return { initialUser: null, auditorOrganizationScans: [] };
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    // Mapeo adaptado exacto a tu payload real de JWT
    const initialUser: User = {
      tenant_id: Number(payload.tenantId ?? payload.sub ?? 0),
      // userId: Number(payload.userId ?? 0),
      // Si el JWT no trae email, ponemos un fallback basado en el ID para que no explote undefined
      email: String(payload.email ?? `user_${payload.userId || "unknown"}@radar.core`),
      tenant_type: (payload.tenant_type ?? payload.tenantType) as User["tenant_type"],
      role: (payload.role ?? payload.role) as User["role"],
      status: (payload.userStatus ?? payload.status) as User["status"],
      planTier: (payload.planTier ?? payload.planTier) as User["planTier"],
    };

    // Si NO es auditor MSSP, no buscamos scans de auditores, pero SÍ devolvemos el initialUser
    if (initialUser.tenant_type !== TENANT_TYPES.MSSP_AUDITOR) {
      return { initialUser, auditorOrganizationScans: [] };
    }

    // Si es auditor, traemos sus targets/scans asignados
    const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      return { initialUser, auditorOrganizationScans: [] };
    }

    const result = await response.json();
    const auditorOrganizationScans =
      result?.success && Array.isArray(result.data) ? result.data : [];

    return { initialUser, auditorOrganizationScans };
  } catch (error) {
    console.error("Error verifying session in PlatformLayout:", error);
    return { initialUser: null, auditorOrganizationScans: [] };
  }
});


export default async function DashboardPage(): Promise<ReactElement> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const organizations = await getMyOrganizations(token);
  const { auditorOrganizationScans } = await getSessionAndAuditorScans();
  // Redirección inmediata a la primera organización del usuario
  const firstOrgId = organizations[0]?.organization_id;
  const firstAuditorOrgId: number | undefined = auditorOrganizationScans[0]?.organizationId
  const orgId = firstAuditorOrgId || firstOrgId

  if (orgId) {
    redirect(`/dashboard/${orgId}`);
  }


  // Si el usuario no tiene organizaciones, evitamos traer scans sueltos de /api/scan/last
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={EMPTY_HOSTS} />
    </DashboardClientComponent>
  );
}