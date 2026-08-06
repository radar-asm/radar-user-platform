import { DashboardClientComponent, DashboardClientComponentContainer } from "@/components/dashboard/dashboardComponents";
import { apiUrl } from '@/helpers/api';
import { cookies } from "next/headers"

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

    console.log("Status de respuesta de Bun:", res.status);
    if (!res.ok) throw new Error("Error al traer hosts");
    return res.json();
  } catch (error) {
    console.error("❌ Error en Server Side Fetch:", error);
    return [];
  }
}

export default async function DashboardPage() {
  const initialHosts = await getLatestHosts();
  console.log(initialHosts)
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={initialHosts} />
    </DashboardClientComponent>
  );
}
