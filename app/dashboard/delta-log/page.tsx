import { DashboardClientComponent } from "@/components/dashboard/dashboardComponents";
import { DataTable } from "@/components/dashboard/data-table";
import TopDeltaDashboardComponent, { DeltaDetails } from "@/components/delta-log/deltalogComponents";

async function getDeltaDashboardData(scanId?: string) {
  try {
    let latestScan;
    if (scanId) {
      const res = await fetch(`http://localhost:8080/api/scan?scanId=${scanId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Error al traer el scan ${scanId}`);
      latestScan = await res.json();
    } else {
      const res = await fetch("http://localhost:8080/api/scan/last", {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Error al traer el último scan");
      latestScan = await res.json();
    }


    const deltaRes = await fetch("http://localhost:8080/api/delta/historic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scanId:scanId?scanId:latestScan.scanId }),
      cache: "no-store",
    });
    if (!deltaRes.ok) throw new Error("Error al traer delta histórico");
    const historicDelta = await deltaRes.json();
    
    const detailsDeltaByScanId = await fetch("http://localhost:8080/api/delta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentScanId:scanId?scanId:latestScan.scanId}),
      cache: "no-store",
    });
    if (!detailsDeltaByScanId.ok) throw new Error("Error al traer delta details");
    const details = await detailsDeltaByScanId.json();

   let normalizedHosts: any[] = [];

   if (Array.isArray(latestScan)) {
    normalizedHosts = latestScan;
   } else if (latestScan && latestScan.hosts && Array.isArray(latestScan.hosts)) {
    normalizedHosts = latestScan;
   } else if (latestScan && latestScan.data && latestScan.data.hosts && Array.isArray(latestScan.data.hosts)) {
     normalizedHosts = latestScan.data;
   }


    return {
      hosts: normalizedHosts || [], 
      history: historicDelta.data || [],
      deltaDetails: details.data || [],
    };

  } catch (error) {
    console.error("❌ Error en Server Side Fetch:", error);
    return { hosts: [], history: [], deltaDetails: [] }; 
  }
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DeltaPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const scanId = resolvedParams.targetId as string | undefined;
  const { hosts, history, deltaDetails } = await getDeltaDashboardData(scanId);

  return (
    <DashboardClientComponent  key={scanId}>
      <TopDeltaDashboardComponent history={history}/>
      <DeltaDetails data={deltaDetails}/>
      <DataTable data={hosts.hosts}/>
    </DashboardClientComponent>
  );
}
