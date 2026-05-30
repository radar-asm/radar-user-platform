import { useEffect, useState } from "react";
import {  InitialHosts } from "./dashboardComponents";
import { AlertTriangle, Plus, ShieldCheck } from "lucide-react";
import { HostAsset } from "./utils";

interface UseAsyncScannerLogicReturn {
  loading: boolean;
  currentPhase: "idle" | "phase-1" | "phase-2" | "phase-3" | "completed";
  currentProgress: number;
  hosts: HostAsset[]; // <-- Acá obligás a que herede tu tipo
  handleStartScan: (target: string) => Promise<void>;
}
export function useAsyncScannerLogic(initialHosts: InitialHosts):UseAsyncScannerLogicReturn {
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts.hosts);
  const [loading, setLoading] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<
    "idle" | "phase-1" | "phase-2" | "phase-3" | "completed"
  >("idle");

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:8080/api/events");
    console.log("eventSource", eventSource);
    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);

        // Guardián para el colazo inicial de conexión
        if (parsed.status === "connected") return;

        console.log("parsed", parsed);
        const eventType = parsed.event;
        const payload = parsed.payload;

        console.log("eventype", eventType);
        if (eventType === "host:discovered") {
          setCurrentPhase("phase-1");
          setCurrentProgress(30);
          setHosts((prev) => {
            // Evitamos duplicados usando el target real del payload
            if (prev.some((h) => h.target === payload.target)) return prev;
            return [payload, ...prev];
          });
        }

        if (
          eventType === "phase-2" ||
          (eventType === "host:updated" && currentPhase === "phase-1")
        ) {
          setCurrentPhase("phase-2");
          setCurrentProgress(60);
        }

        if (eventType === "host:updated") {
          console.log(parsed.status);
          setCurrentPhase("phase-3");
          setCurrentProgress(85);
          setHosts((prev) =>
            prev.map((h) =>
              h.target === payload.target
                ? { ...h, ...payload, status: parsed.status }
                : h,
            ),
          );
        }

        if (eventType === "scan:finished" || parsed.status === "completed") {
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
    setHosts([]);
    setCurrentPhase("phase-1");
    try {
      const response = await fetch("http://localhost:8080/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      console.log("response", response);
      if (!response.ok) throw new Error("Falló el disparo de infraestructura");
      console.log("response", response);
    } catch (err) {
      console.log("fallo el handle Start Scan");
      console.error(err);
      setLoading(false);
      setCurrentPhase("idle");
    }
  };

  return {
    loading,
    currentPhase,
    currentProgress,
    hosts,
    handleStartScan,
  };
}

export function useScannerVulnMetrics(hosts: HostAsset[]) {
  const totalAssets = hosts.length;
  const criticalHosts = hosts.filter((h) => h.priority >= 2).length;
  const verifiedServers = hosts.filter(
    (h) => h.webserver && h.webserver !== "Desconocido",
  ).length;

  // Sumatoria total de la superficie de ataque física expuesta (Fallas de cabeceras + Puertos)
  const totalVulnerabilities = hosts.reduce((sum, h) => {
    console.log("h crudo", h);
    const intel = Array.isArray(h.http_intel) ? h.http_intel[0] : h.http_intel;

    console.log("intel vulnt", intel);
    if (!intel) {
      return sum + (h.open_ports?.length || 0);
    }

    const sec = intel.security || {};

    const hasHSTS =
      sec["strict-transport-security"] !== undefined
        ? sec["strict-transport-security"]
        : sec.hsts;
    const hasCSP =
      sec["content-security-policy"] !== undefined
        ? sec["content-security-policy"]
        : sec.csp;
    const hasXFO =
      sec["x-frame-options"] !== undefined ? sec["x-frame-options"] : sec.xfo;
    const hasNosniff =
      sec["x-content-type-options"] !== undefined
        ? sec["x-content-type-options"]
        : sec.nosniff;

    // Contamos cuántas de las configuraciones fundamentales están explícitamente en false
    const missingHeaders = [hasHSTS, hasCSP, hasXFO, hasNosniff].filter(
      (status) => status === false,
    ).length;

    // 3. Sumamos los puertos abiertos detectados en este host
    const openPortsCount = h.open_ports?.length || 0;

    // Retornamos el acumulado total hacia la siguiente iteración
    return sum + missingHeaders + openPortsCount;
  }, 0);

  const cardsData = [
    {
      id: 1,
      title: "global risk score",
      bigNumber: criticalHosts > 0 ? "HIGH" : "SAFE",
      greyText: "Perimetral exposure rating",
      icon: <ShieldCheck />,
      color: criticalHosts > 0 ? "text-red-500" : "text-emerald-500",
    },
    {
      id: 2,
      title: "total assets discovered",
      bigNumber: totalAssets,
      greyText: "Live infrastructure targets",
      icon: <Plus />,
      color: "text-blue-400",
    },
    {
      id: 3,
      title: "attack surface alerts",
      bigNumber: totalVulnerabilities,
      greyText: `${criticalHosts} hosts require urgent isolation`,
      icon: <AlertTriangle />,
      color: totalVulnerabilities > 0 ? "text-red-500" : "text-zinc-600",
    },
    {
      id: 4,
      title: "server identity verification",
      bigNumber: verifiedServers,
      greyText: "Hosts with active fingerprints",
      icon: <ShieldCheck />,
      color: "text-amber-400",
    },
  ];

  return { cardsData };
}
