import { useEffect, useState } from "react";
import { InitialHosts } from "./dashboardComponents";
import { AlertTriangle, Plus, ShieldCheck } from "lucide-react";
import { HostAsset } from "./utils";

interface UseAsyncScannerLogicReturn {
  loading: boolean;
  currentPhase: "idle" | "phase-1" | "phase-2" | "phase-3" | "completed";
  currentProgress: number;
  hosts: HostAsset[];
  handleStartScan: (target: string) => Promise<void>;
}
export function useAsyncScannerLogic(initialHosts: InitialHosts): UseAsyncScannerLogicReturn {
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts?.hosts || []);
  const [loading, setLoading] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<
    "idle" | "phase-1" | "phase-2" | "phase-3" | "completed"
  >("idle");

  useEffect(() => {
    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });
    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        console.log("host", hosts)
        if (parsed.status === "connected") return;
        console.log("parsed", parsed)
        const eventType = parsed.event;
        const payload = parsed.payload;
        console.log("payload", payload)
        if (eventType === "host:discovered") {
          setCurrentPhase("phase-1");
          setCurrentProgress(30);
          setHosts((prev) => {
            if (prev.some((h) => h.host === payload.host)) return prev;
            const normalizedPayload = {
              ...payload,
              target: payload.host // 🟢 Forzamos que 'target' exista y tenga el dominio
            };

            return [normalizedPayload, ...prev];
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
          setCurrentPhase("phase-3");
          setCurrentProgress(85);
          setHosts((prev) =>
            prev.map((h) =>
              h.host === payload.target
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
      // 1. Le pegamos al Route Handler de Next.js (mismo origen)
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Error retornado por la API:", errorData);
        throw new Error("Falló el disparo de infraestructura");
      }

      const data = await response.json();
      console.log("Escaneo iniciado con éxito:", data);

    } catch (err) {
      console.log("Falló el handleStartScan");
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
    const intel = Array.isArray(h.http_intel) ? h.http_intel[0] : h.http_intel;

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
      bigNumber: typeof criticalHosts === "number" ? (criticalHosts > 0 ? "HIGH" : "SAFE") : "NONE",
      greyText: "Perimetral exposure rating",
      icon: <ShieldCheck />,
      color: typeof criticalHosts === "number" ? (criticalHosts > 0 ? "text-red-500" : "text-emerald-500") : "text-zinc-500",
    },
    {
      id: 2,
      title: "total assets discovered",
      bigNumber: totalAssets ?? "—",
      greyText: "Live infrastructure targets",
      icon: <Plus />,
      color: totalAssets ? "text-blue-400" : "text-zinc-500",
    },
    {
      id: 3,
      title: "attack surface alerts",
      bigNumber: totalVulnerabilities ?? "—",
      greyText: typeof criticalHosts === "number"
        ? `${criticalHosts} hosts require urgent isolation`
        : "No infrastructure scanned yet",
      icon: <AlertTriangle />,
      color: totalVulnerabilities > 0 ? "text-red-500" : "text-zinc-500"
    },
    {
      id: 4,
      title: "server identity verification",
      bigNumber: verifiedServers ?? "—",
      greyText: "Hosts with active fingerprints",
      icon: <ShieldCheck />,
      color: verifiedServers ? "text-amber-400" : "text-zinc-500",
    },
  ];

  return { cardsData };
}
