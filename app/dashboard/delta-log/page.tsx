import { DashboardClientComponent } from "@/components/dashboard/dashboardComponents";
import TopDeltaDashboardComponent, { DeltaDetails } from "@/components/delta-log/deltalogComponents";

async function getDeltaDashboardData() {
  try {
    const res = await fetch("http://localhost:8080/api/scan/last", {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Error al traer hosts");
    
    const latestScan = await res.json(); 

    const deltaRes = await fetch("http://localhost:8080/api/delta/historic", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        scanId: latestScan.scanId 
      }),
      cache: "no-store",
    });
    if (!deltaRes.ok) throw new Error("Error al traer delta");

    const historicDelta = await deltaRes.json();

    const detailsDeltaByScanId= await fetch("http://localhost:8080/api/delta",{
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currentScanId: latestScan.scanId 
      }),
      cache: "no-store",
    })
   if (!detailsDeltaByScanId)  throw new Error("Error al traer delta details");

   const details= await detailsDeltaByScanId.json()
    return {
      hosts: latestScan|| [], 
      history: historicDelta.data || [],
      deltaDetails: details.data || [],
    };

  } catch (error) {
    console.error("❌ Error en Server Side Fetch:", error);
    // Devolvemos un fallback seguro con la misma estructura para que el Front no rompa
    return { hosts: [], history: [] };
  }
}

export default async function DeltaPage() {
  // Desestructuramos la data limpia que bajó del servidor
  const { hosts, history,deltaDetails } = await getDeltaDashboardData();

  return (
    <DashboardClientComponent initialHosts={hosts}>
        <TopDeltaDashboardComponent history={history}/>
        <DeltaDetails data={deltaDetails}/>
    </DashboardClientComponent>
  );
}
