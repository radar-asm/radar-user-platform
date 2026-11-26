import { InitialHosts, UseAsyncScannerLogicReturn } from '@/app/types';
import { useEffect, useRef, useState } from "react";
import { toast } from 'sonner';
import { HostAsset, parseStreamHost, ScanSummarySchema } from "./utils";


export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts?.hosts || []);
  const [summary, setSummary] = useState(initialHosts?.summary ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setHosts(initialHosts?.hosts || []);
    setSummary(initialHosts?.summary ?? null);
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

        if (parsed.status === "completed") {
          const parsedSummary = ScanSummarySchema.safeParse(parsed.summary);
          if (parsedSummary.success) {
            setSummary(parsedSummary.data);
          } else {
            toast.error("Scan completed, but its summary could not be loaded");
          }
          finishScanLoading();
        } else if (eventType === "scan:failed" || parsed.status === "failed") {
          finishScanLoading();
          toast.error("The scan could not be finalized");
        } else if (eventType === "scan:finished" || eventType === "scan:completed") {
          // Compatibility with terminal event names that do not include a status.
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
    setSummary(null);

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
    summary,
    handleStartScan,
  };
}
