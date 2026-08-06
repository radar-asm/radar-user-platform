import { DashboardClientComponent, DashboardClientComponentContainer } from "@/components/dashboard/dashboardComponents";
import { apiUrl } from '@/helpers/api';
import { cookies } from "next/headers"

async function getLatestHosts(cookieString: string) {
  try {
    const res = await fetch(`${apiUrl}/api/scan/last`, {
      cache: "no-store",
      headers: {
        "Cookie": cookieString,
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
  const cookieStore = await cookies();
  const allCookies = cookieStore.toString();

  const initialHosts = await getLatestHosts(allCookies);
  console.log(initialHosts)
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={initialHosts} />
    </DashboardClientComponent>
  );
}
