"use client";
import { AlertTriangle, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataTable } from "../ui/data-table";
import { useEffect, useState } from "react";

export type MetricCard = {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: any;
  color: string;
};

export interface InitialHosts {

scanId:number; 
targetRoot:string; 
previousAssetsCount:number; 
hosts:HostAsset[];
}


export interface HostAsset {
  scanId: number;
  status: string;
  target: string;
  ip: string;
  priority: number;
  webserver: string;
  open_ports: Array<{
    port: number;
    service: string;
    version: string;
  }>;
  http_intel: Array<{
    protocol: number;
    status: number;
    security: {
      "strict-transport-security": boolean;
      "content-security-policy": boolean;
      "x-frame-options": boolean;
      "x-content-type-options": boolean;
    };
    server: string;
    poweredBy: string | null;
  }>;
}


export function DashboardClientComponent({initialHosts}:{initialHosts:InitialHosts}) {
  console.log("initialhost",initialHosts,initialHosts.hosts)
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts.hosts);
  const [loading, setLoading] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<"idle" | "phase-1" | "phase-2" | "phase-3" | "completed">("idle");


useEffect(() => {
  const eventSource = new EventSource("http://localhost:8080/api/events");
   console.log("eventSource",eventSource)
   eventSource.onmessage = (event) => {
  try {
    const parsed = JSON.parse(event.data);
    
    // Guardián para el colazo inicial de conexión
    if (parsed.status === "connected") return; 

    console.log("parsed",parsed)
    const eventType = parsed.event; 
    const payload = parsed.payload;

    console.log("eventype",eventType)
    if (eventType === "host:discovered") {
      setCurrentPhase("phase-1");
      setCurrentProgress(30);
      setHosts((prev) => {
        // Evitamos duplicados usando el target real del payload
        if (prev.some((h) => h.target === payload.target)) return prev;
        return [payload, ...prev];
      });
    }

    if (eventType === "phase-2" || (eventType === "host:updated" && currentPhase === "phase-1")) {
      setCurrentPhase("phase-2");
      setCurrentProgress(60);
    }

    if (eventType === "host:updated") {
      console.log(parsed.status)
      setCurrentPhase("phase-3");
      setCurrentProgress(85);
      setHosts((prev) =>
        prev.map((h) => (h.target === payload.target ? { ...h, ...payload, status: parsed.status } : h))
      );
    }

    if (eventType === "scan:finished" || parsed.status==="completed") {
      setCurrentPhase("completed");
      setCurrentProgress(100);
      setLoading(false);
    }
  } catch (err) {
    console.error("Error procesando SSE:", err);
  }
};

    return () => eventSource.close();
  }, []);


const handleStartScan = async (target: string) => {
    setLoading(true);
    setCurrentProgress(10);
    setHosts([])
    setCurrentPhase("phase-1");
    try {
      const response = await fetch("http://localhost:8080/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
       console.log("response",response)
      if (!response.ok) throw new Error("Falló el disparo de infraestructura");
      console.log("response",response)
    } catch (err) {
      console.log("fallo el handle Start Scan")
      console.error(err);
      setLoading(false);
      setCurrentPhase("idle");
    }
  };

console.log("hosts",hosts)

// --- CÓMPUTOS DERIVADOS ---
const totalAssets = hosts.length;

// Cantidad de servidores cuya criticidad estática es alta (prioridad 3)
const criticalHosts = hosts.filter(h => h.priority === 3).length;

// Servidores con fingerprint de software activo e identificado
const verifiedServers = hosts.filter(h => h.webserver && h.webserver !== "Desconocido").length;

// Sumatoria total de la superficie de ataque física expuesta (Fallas de cabeceras + Puertos)
const totalVulnerabilities = hosts.reduce((sum, h) => {
  console.log("h crudo",h)
   const intel = Array.isArray(h.http_intel) ? h.http_intel[0] : h.http_intel;

  console.log("intel vulnt",intel)
  if (!intel) {
    return sum + (h.open_ports?.length || 0);
  }

  const sec = intel.security || {};

// Chequeamos las cabeceras tolerando tanto las keys de red nativas como las simplificadas del radar
  const hasHSTS = sec["strict-transport-security"] !== undefined ? sec["strict-transport-security"] : sec.hsts;
  const hasCSP = sec["content-security-policy"] !== undefined ? sec["content-security-policy"] : sec.csp;
  const hasXFO = sec["x-frame-options"] !== undefined ? sec["x-frame-options"] : sec.xfo;
  const hasNosniff = sec["x-content-type-options"] !== undefined ? sec["x-content-type-options"] : sec.nosniff;

  // Contamos cuántas de las configuraciones fundamentales están explícitamente en false
  const missingHeaders = [hasHSTS, hasCSP, hasXFO, hasNosniff]
    .filter(status => status === false).length;

  // 3. Sumamos los puertos abiertos detectados en este host
  const openPortsCount = h.open_ports?.length || 0;

  // Retornamos el acumulado total hacia la siguiente iteración
  return sum + missingHeaders + openPortsCount;
}, 0);


// --- REARMADO ESTRICTO DE CARDS DATA ---
const cardsData = [
  { 
    id: 1, 
    title: "global risk score", 
    // El estado global pasa a ser HIGH si hay hosts críticos expuestos en prioridad 3
    bigNumber: criticalHosts > 0 ? "HIGH" : "SAFE", 
    greyText: "Perimetral exposure rating", 
    icon: <ShieldCheck />, 
    color: criticalHosts > 0 ? "text-red-500" : "text-emerald-500" 
  },
  { 
    id: 2, 
    title: "total assets discovered", 
    bigNumber: totalAssets, 
    greyText: "Live infrastructure targets", 
    icon: <Plus />, 
    color: "text-blue-400" 
  },
  { 
    id: 3, 
    title: "attack surface alerts", 
    // Mostramos la sumatoria total de fallas (métrica real de brechas encontradas)
    bigNumber: totalVulnerabilities, 
    // Agregamos en el texto chico el contexto de cuántos hosts físicos están comprometidos
    greyText: `${criticalHosts} hosts require urgent isolation`, 
    icon: <AlertTriangle />, 
    color: totalVulnerabilities > 0 ? "text-red-500" : "text-zinc-600" 
  },
  { 
    id: 4, 
    title: "server identity verification", 
    bigNumber: verifiedServers, 
    greyText: "Hosts with active fingerprints", 
    icon: <ShieldCheck />, 
    color: "text-amber-400" 
  },
];


return (
    <section className="space-y-6">
      {/* 1. Tarjetas reciben data calculada en caliente */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cardsData.map((item) => (
          <DashboardCard item={item} key={item.id} />
        ))}
      </div>

      {/* 2. El panel recibe la función de disparo y el estado de la barra */}
      <MiddleDashboardPanel 
        onStartScan={handleStartScan} 
        loading={loading} 
        progress={currentProgress}
        phase={currentPhase}
      />

      {/* 3. La tabla recibe el array reactivo que muta con Docker */}
      <DataTable data={hosts} />
    </section>
  );
}

export function DashboardCard({ item }: { item: MetricCard }) {
return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
          <div>{item.bigNumber}</div>
          <span className={item.color}>{item.icon}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{item.greyText}</p>
      </CardContent>
    </Card>
  );
}




interface MiddleDashboardPanelProps {
  onStartScan: (target: string) => Promise<void>;
  loading: boolean;
  progress: number;
  phase: string;
}

export function MiddleDashboardPanel({ onStartScan, loading, progress, phase }: MiddleDashboardPanelProps) { 
  const [inputTarget, setInputTarget] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inputTarget.trim() || loading) return;
    onStartScan(inputTarget.trim());
  }

  return (
    <Card className="bg-zinc-950 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          ACTIVE SCAN CONTROL PANEL
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              SCAN INITIATION
            </CardTitle>
            {loading && (
              <CardTitle className="text-xs font-bold tracking-wider text-[#deff9a] uppercase">
                {progress}%
              </CardTitle>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Formulario de control integrado */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                type="text"
                placeholder="ej. nmap.org"
                value={inputTarget}
                onChange={(e) => setInputTarget(e.target.value)}
                disabled={loading}
                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-zinc-700 disabled:opacity-50"
              />
              <Button 
                type="submit"
                disabled={loading || inputTarget?false:true}
                className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
              >
                {loading ? "SCANNING TARGET..." : "START SURFACE SCAN"}
              </Button>
            </form>

            {/* Panel de Estado de Fases Dinámico */}
            <div className="space-y-4 pt-2">
              <div className="flex justify-between text-sm text-zinc-300">
                Phase 1: Domain Ingest
                {phase !== "idle" && phase !== "phase-1" ? (
                  <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5">
                    <ShieldCheck className="size-3" /> Done
                  </Badge>
                ) : phase === "phase-1" ? (
                  <Badge variant="outline" className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5 animate-pulse">
                    <RefreshCw className="size-3 animate-spin" /> Ingesting
                  </Badge>
                ) : <span className="text-zinc-600 text-xs">Waiting...</span>}
              </div>

              <div className="flex justify-between text-sm text-zinc-300">
                Phase 2: DNS Map
                {phase === "phase-3" || phase === "completed" ? (
                  <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5">
                    <ShieldCheck className="size-3" /> Done
                  </Badge>
                ) : phase === "phase-2" ? (
                  <Badge variant="outline" className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5">
                    <RefreshCw className="size-3 animate-spin" /> Mapping
                  </Badge>
                ) : <span className="text-zinc-600 text-xs">Waiting...</span>}
              </div>

              <div className="flex justify-between text-sm text-zinc-300">
                Phase 3: Fingerprinting
                {phase === "completed" ? (
                  <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5">
                    <ShieldCheck className="size-3" /> Done
                  </Badge>
                ) : phase === "phase-3" ? (
                  <Badge variant="outline" className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5">
                    <RefreshCw className="size-3 animate-spin" /> Scanning
                  </Badge>
                ) : <span className="text-zinc-600 text-xs">Waiting...</span>}
              </div>
            </div>

          </CardContent>
        </Card>
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              SCAN SCHEDULER
            </CardTitle>
          </CardHeader>
        </Card>
      </CardContent>
    </Card>
  );
}
