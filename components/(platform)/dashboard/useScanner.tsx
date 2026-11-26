import { InitialHosts, UseAsyncScannerLogicReturn } from '@/app/types';
import { AlertTriangle, Heart, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from 'sonner';
import { HostAsset, parseStreamHost } from "./utils";


export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts?.hosts || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setHosts(initialHosts?.hosts || []);
  }, [initialHosts]);

  // Bandera para evitar que un evento tardío re-active el loading si ya finalizó
  const streamEndedRef = useRef(false);

  const finishScanLoading = () => {
    streamEndedRef.current = true;
    setLoading(false);
  };

  useEffect(() => {
    streamEndedRef.current = false;

    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });

    const handleMessage = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.status === "connected") return;

        if (!streamEndedRef.current) {
          setLoading(true);
        }

        const eventType = parsed.event;
        const payload = parsed.payload;

        if (eventType === "host:discovered") {
          const discoveredHost = parseStreamHost(payload);
          setHosts((prev) => {
            const existingIndex = prev.findIndex((host) => host.host === discoveredHost.host);
            if (existingIndex === -1) return [discoveredHost, ...prev];

            return prev.map((host, index) => (
              index === existingIndex ? parseStreamHost({ ...host, ...payload, host: discoveredHost.host }) : host
            ));
          });
        }

        if (eventType === "host:updated") {
          const targetHost = payload.host || payload.target;
          setHosts((prev) => prev.map((host) => (
            host.host === targetHost
              ? parseStreamHost({ ...host, ...payload, host: targetHost })
              : host
          )));
        }

        if (
          eventType === "scan:finished" ||
          eventType === "scan:completed" ||
          parsed.status === "completed"
        ) {
          finishScanLoading();
        }
      } catch (err) {
        console.error("Error procesando SSE:", err);
      }
    };

    eventSource.onmessage = handleMessage;
    eventSource.addEventListener("radar_event", handleMessage);
    eventSource.onerror = (err) => {
      console.error("[SSE Proxy Error]:", err);
      // EventSource retries automatically. Closing here turns a transient
      // tunnel/serverless timeout into a permanent disconnect
      if (eventSource.readyState === EventSource.CLOSED && !streamEndedRef.current) {
        toast.error("Something went wrong while connecting to the scan");
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const handleStartScan = async (target: string, isOsintMode: boolean) => {
    streamEndedRef.current = false;
    setLoading(true);
    setHosts([]);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, isOsintMode }),
      });

      const data: { requiresVerification: boolean, error: string, message: string } = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data?.requiresVerification) {
          onRequiresValidation?.(
            target,
            data.message ||
            "The organization does not exist or has not been verified through the Ownership Challenge.",
          );
          finishScanLoading();
          return { success: false, requiresVerification: true };
        }
        if (data.message === "No perteneces a esta organización o el objetivo no ha sido registrado.") {
          finishScanLoading();
          toast.error("This target is managed by an existing organization. Please contact your infrastructure administrator to receive an invitation code/link")
        } else {
          toast.error(data.message || "Unable to start scan");
          finishScanLoading();
          return { success: false };
        }
      }

      return { success: true };
    } catch (err) {
      console.error("Falló el handleStartScan:", err);
      toast.error("Something went wrong while connecting to the server");
      finishScanLoading();
      return { success: false };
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
    (h) => h.webserver && /(?:\/|\s)\d+(?:\.\d+)*/.test(h.webserver),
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

    const missingHeaders = [hasHSTS, hasCSP, hasXFO, hasNosniff].filter(
      (status) => status === false,
    ).length;

    const openPortsCount = h.open_ports?.length || 0;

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
      icon: <Heart />,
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
