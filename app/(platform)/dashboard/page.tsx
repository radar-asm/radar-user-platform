import { InitialHosts, OrganizationDTO } from '@/app/types';
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { apiUrl } from '@/helpers/dictionary';
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ReactElement } from 'react';

export const dynamic = "force-dynamic";

async function getMyOrganizations(token: string | undefined): Promise<OrganizationDTO[]> {
  if (!token) return [];

  try {
    const response = await fetch(`${apiUrl}/api/organization`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });

    if (!response.ok) throw new Error("Error fetching orgs");

    const data = await response.json();
    return Array.isArray(data.data) ? data.data : [];
  } catch (error) {
    console.error("Error fetching organizations:", error);
    return [];
  }
}

async function getLatestHosts(token: string | undefined): Promise<InitialHosts> {
  try {
    const res = await fetch(`${apiUrl}/api/scan/last`, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });

    if (!res.ok) throw new Error("Error al traer hosts");
    return (await res.json()) ?? {
      scanId: 0,
      targetRoot: "",
      previousAssetsCount: 0,
      hosts: [],
    };
  } catch (error) {
    console.error("❌ Error en Server Side Fetch:", error);
    return {
      scanId: 0,
      targetRoot: "",
      previousAssetsCount: 0,
      hosts: [],
    };
  }
}

export default async function DashboardPage(): Promise<ReactElement> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;


  const organizations = await getMyOrganizations(token);


  if (organizations.length > 0 && organizations[0]?.organization_id) {
    redirect(`/dashboard/${organizations[0].organization_id}`);
  }


  const initialHosts = await getLatestHosts(token);

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={initialHosts} />
    </DashboardClientComponent>
  );
}