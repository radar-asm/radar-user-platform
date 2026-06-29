import { DashboardClientComponent } from "@/components/dashboard/dashboardComponents";
import { DataTable } from "@/components/dashboard/data-table";
import TopDeltaDashboardComponent, { DeltaDetails } from "@/components/delta-log/deltalogComponents";
// import PremiumLockOverlay from "@/components/auth/PremiumLockOverlay"; // Tu nuevo overlay
import { cookies } from "next/headers";

async function getDeltaDashboardData(cookieString: string, scanId?: string) {
  try {
    
    // 1. Fetch de Scan
    const scanUrl = scanId 
      ? `http://localhost:8080/api/scan?scanId=${scanId}` 
      : "http://localhost:8080/api/scan/last";

    const res = await fetch(scanUrl, {
      cache: "no-store",
      headers: {
        "Cookie": cookieString,
        "Content-Type": "application/json",
      }
    });

    // 🔒 CAPTURA DE PLAN/PERMISOS: Si el backend dice que no está autorizado o requiere pago
    if (res.status === 401 || res.status === 403) {
      return { hosts: [], history: [], deltaDetails: [], isPremiumLocked: true };
    }

    if (!res.ok) {
      console.warn(`[Scan Fetch] Status: ${res.status}`);
      return { hosts: [], history: [], deltaDetails: [], isError: true };
    }
    
  const  latestScan = await res.json();

    // Determinar el ID para los siguientes requests de forma segura
    const activeScanId = scanId ? scanId : latestScan?.scanId;
    if (!activeScanId) {
      return { hosts: [], history: [], deltaDetails: [] };
    }

    // 2. Fetch de Delta Histórico
    const deltaRes = await fetch(`http://localhost:8080/api/delta/historic?scanId=${activeScanId}`, {
      method: "GET",
      headers: { 
        "Cookie": cookieString, // Es buena práctica pasar la cookie a todo el ecosistema si está protegido
        "Content-Type": "application/json" 
      },
      // body: JSON.stringify({ scanId: activeScanId }),
      cache: "no-store",
    });
    
    const historicDelta = deltaRes.ok ? await deltaRes.json() : { data: [] };
    
    // 3. Fetch de Delta Details
    const detailsDeltaByScanId = await fetch("http://localhost:8080/api/delta", {
      method: "POST",
      headers: { 
        "Cookie": cookieString,
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({ currentScanId: activeScanId }),
      cache: "no-store",
    });
    console.log({detailsDeltaByScanId})
    const details = detailsDeltaByScanId.ok ? await detailsDeltaByScanId.json() : { data: [] };

    // Normalización segura de hosts para evitar romper el árbol de propiedades
    let normalizedHostsData: any[] = [];
    if (Array.isArray(latestScan)) {
      normalizedHostsData = latestScan;
    } else if (latestScan?.hosts && Array.isArray(latestScan.hosts)) {
      normalizedHostsData = latestScan.hosts; // Guardamos directamente el array interno
    } else if (latestScan?.data?.hosts && Array.isArray(latestScan.data.hosts)) {
      normalizedHostsData = latestScan.data.hosts;
    }

    return {
      hosts: normalizedHostsData, 
      history: historicDelta.data || [],
      deltaDetails: details.data || [],
      isPremiumLocked: false
    };

  } catch (error) {
    console.error("❌ Error crítico en Server Side Fetch:", error);
    // Devolvemos estructuras vacías pero seguras para que el frontend no intente leer de undefined
    return { hosts: [], history: [], deltaDetails: [], isError: true }; 
  }
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DeltaPage({ searchParams }: PageProps) {
  const cookieStore = await cookies(); 
  const allCookies = cookieStore.toString();
  const resolvedParams = await searchParams;
  const scanId = resolvedParams.targetId as string | undefined;
  
  const { hosts, history, deltaDetails, isPremiumLocked, isError } = await getDeltaDashboardData(allCookies, scanId);

  // Si hubo un error de conexión o caída total del backend (no relacionado con planes)
  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-zinc-950 text-white p-4">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="text-zinc-400 text-sm mt-1">Unable to fetch latest security infrastructure intelligence.</p>
      </div>
    );
  }

  console.log(isPremiumLocked)
  return (
    <DashboardClientComponent key={scanId}>
      {/* El overlay se activa basándose en la respuesta real de tu API del backend */}
        <TopDeltaDashboardComponent history={history}/>
        <DeltaDetails data={deltaDetails}/>
        {/* Pasamos directamente el array "hosts" sanitizado, evitando el .hosts del undefined */}
        <DataTable data={hosts}/>
    </DashboardClientComponent>
  );
}
