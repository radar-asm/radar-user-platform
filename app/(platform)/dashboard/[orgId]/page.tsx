import { InitialHosts } from '@/app/types';
import { DashboardClientComponent } from '@/components/(platform)/dashboard/container';
import { DashboardClientComponentContainer } from '@/components/(platform)/dashboard/dashboardComponents';
import { apiUrl } from '@/helpers/dictionary';


import { cookies } from "next/headers";
import { ReactElement } from 'react';

export const dynamic = "force-dynamic";

async function getLatestHosts(): Promise<InitialHosts> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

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
  const initialHosts = await getLatestHosts();

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={initialHosts} />
    </DashboardClientComponent>
  );
}

