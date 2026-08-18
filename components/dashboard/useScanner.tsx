import { useEffect, useRef, useState } from "react";
import { InitialHosts } from "./dashboardComponents";
import { AlertTriangle, Plus, ShieldCheck } from "lucide-react";
import { HostAsset } from "./utils";
import { toast } from 'sonner';

interface UseAsyncScannerLogicReturn {
  loading: boolean;
  hosts: HostAsset[];
  handleStartScan: (target: string) => Promise<{ success: boolean; requiresVerification?: boolean }>;
}
export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts?.hosts || []);
  const [loading, setLoading] = useState(false);

  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Función para reiniciar el contador de inactividad de datos
  const resetInactivityTimer = () => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    // Si pasan 12 segundos sin que llegue NINGÚN evento SSE nuevo, apagamos el loading
    inactivityTimerRef.current = setTimeout(() => {
      setLoading(false);
    }, 12000);
  };

  useEffect(() => {
    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.status === "connected") return;

        // Cada vez que llega un evento relevante, mantenemos el spinner vivo
        setLoading(true);
        resetInactivityTimer();

        const eventType = parsed.event;
        const payload = parsed.payload;

        if (eventType === "host:discovered") {
          setHosts((prev) => {
            const hostName = payload.host || payload.target;
            if (prev.some((h) => h.host === hostName)) return prev;

            return [
              {
                ...payload,
                host: hostName,
                target: hostName,
              },
              ...prev,
            ];
          });
        }

        if (eventType === "host:updated") {
          setHosts((prev) =>
            prev.map((h) => {
              const targetHost = payload.host || payload.target;
              return h.host === targetHost
                ? { ...h, ...payload, status: parsed.status || h.status }
                : h;
            })
          );
        }

        // CONDICIÓN DE CORTE 1: El servidor manda señal explícita de fin
        if (
          eventType === "scan:finished" ||
          eventType === "scan:completed" ||
          parsed.status === "completed"
        ) {
          if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error procesando SSE:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("[SSE Proxy Error]:", err);
      // Si el stream se corta por error, frenamos el loader
      setLoading(false);
    };

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      eventSource.close();
    };
  }, []);

  const handleStartScan = async (target: string) => {
    setLoading(true);
    setHosts([]);

    try {
      // 1. Le pegamos al Route Handler de Next.js (mismo origen)
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 403 && data?.requiresVerification) {
          onRequiresValidation?.(
            target,
            data.message ||
            "La organización no existe o no ha sido verificada mediante Ownership Challenge.",
          );

          return { success: false, requiresVerification: true };
        }
        toast.error(data.message)
        // console.error("Error retornado por la API:", data);
        setLoading(false);
        return { success: false };
      }

      return { success: true };
    } catch (err) {
      console.log("Falló el handleStartScan");
      console.error(err);
      toast.error("Algo salió mal")
      setLoading(false);
      return { success: false };
    } finally {
      setLoading(false)
    }
  };

  return {
    loading,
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
