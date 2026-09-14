import { DashboardClientComponent } from '@/components/dashboard/container';
import { DashboardClientComponentContainer } from "@/components/dashboard/dashboardComponents";
import { apiUrl } from '@/helpers/api';
import { cookies } from "next/headers"

export const dynamic = "force-dynamic";

async function getLatestHosts() {
  try {
    console.log("dashboard")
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
    return res.json();
  } catch (error) {
    console.error("❌ Error en Server Side Fetch:", error);
    return [];
  }
}

export default async function DashboardPage() {
  const initialHosts = await getLatestHosts();

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={initialHosts} />
    </DashboardClientComponent>
  );
}
