import { DataTable } from "@/components/dashboard/data-table";
import TopDeltaDashboardComponent from "@/components/delta-log/deltalogComponents";
import { apiUrl } from '@/helpers/api';
import Link from "next/link";
import { cookies } from "next/headers";
import { Badge } from '@/components/ui/badge';
import { DashboardClientComponent } from '@/components/dashboard/container';
import { PageProps } from '@/app/types';
import { DeltaDetails } from '@/components/delta-log/deltaHistoricsChanges';

async function getDeltaDashboardData(scanId?: string) {
  console.log("delta dashboard sse")
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  try {
    console.log({ scanId })
    // 1. Fetch de Scan
    const scanUrl = scanId
      ? `${apiUrl}/api/scan?scanId=${scanId}`
      : `${apiUrl}/api/scan/last`;

    const res = await fetch(scanUrl, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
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

    const latestScan = await res.json();

    // Determinar el ID para los siguientes requests de forma segura
    const activeScanId = scanId ? scanId : latestScan?.scanId;
    if (!activeScanId) {
      return { hosts: [], history: [], deltaDetails: [] };
    }

    // necesito solo las ultimas dos partes de la url del host, por ejemplo: "sub.example.com" -> "example.com"
    console.log(latestScan.hosts)
    const domainParts = !scanId ? latestScan.hosts[0]?.host?.split(".") : latestScan.data.hosts[0]?.host?.split(".");
    const domain = domainParts?.slice(-2).join(".");

    // 2. Fetch de Delta Histórico
    const deltaRes = await fetch(`${apiUrl}/api/delta/historic?domain=${domain}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      cache: "no-store",
    });

    const historicDelta = deltaRes.ok ? await deltaRes.json() : { data: [] };

    // 3. Fetch de Delta Details
    const detailsDeltaByScanId = await fetch(`${apiUrl}/api/delta`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ currentScanId: activeScanId }),
      cache: "no-store",
    });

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
    // console.log({ normalizedHostsData, historicDelta, details })
    return {
      hosts: normalizedHostsData,
      history: historicDelta.data || [],
      deltaDetails: details.data || [],
      isPremiumLocked: deltaRes.status === 403 ? true : false,
    };

  } catch (error) {
    console.error("❌ Error crítico en Server Side Fetch:", error);
    // Devolvemos estructuras vacías pero seguras para que el frontend no intente leer de undefined
    return { hosts: [], history: [], deltaDetails: [], isError: true };
  }
}



export default async function DeltaPage({ searchParams }: PageProps) {

  const resolvedParams = await searchParams;
  const scanId = resolvedParams.targetId as string | undefined;

  const { hosts, history, deltaDetails, isPremiumLocked, isError } = await getDeltaDashboardData(scanId);

  // Si hubo un error de conexión o caída total del backend (no relacionado con planes)
  if (isError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-zinc-950 text-white p-4">
        <h2 className="text-xl font-bold text-red-400">Connection Error</h2>
        <p className="text-zinc-400 text-sm mt-1">Unable to fetch latest security infrastructure intelligence.</p>
      </div>
    );
  }


  return (
    <DashboardClientComponent key={scanId}>
      {isPremiumLocked ? (
        <div className="flex  w-full flex-col items-center justify-center bg-zinc-950 text-white p-4 border border-zinc-800 rounded-lg  ">
          <Badge
            variant="outline"
            className="text-[10px] font-mono tracking-wider text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/10"
          >
            ENTERPRISE FEATURE
          </Badge>
          <h2 className="text-xl font-bold text-yellow-400">Historics Delta requires a premium subscription</h2>
          <p className="text-zinc-400 text-sm mt-1">Please upgrade your plan to access this feature.</p>
          <Link href="/pricing" className="mt-4 px-4 py-2 bg-yellow-500 text-zinc-950 rounded hover:bg-yellow-600 transition">Upgrade Now</Link>
        </div>
      ) : (
        <>
          <TopDeltaDashboardComponent history={history} />
          <DeltaDetails data={deltaDetails} />
        </>)}

      <DataTable data={hosts} loading={false} />
    </DashboardClientComponent>
  );
}
