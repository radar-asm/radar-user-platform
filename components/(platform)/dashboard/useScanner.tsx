import type {
  ActiveScanContext,
  InitialHosts,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
  UseAsyncScannerLogicReturn,
} from "@/app/types";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CurrentActiveScanResponseSchema,
  InitialHostsSchema,
  ScanStartedPayloadSchema,
  ScannerEventSchema,
  StartScanErrorSchema,
  StartScanResponseSchema,
  type ScannerEvent,
  parseScannerHost,
} from "./scannerContracts";
import { ScanSummarySchema } from "./utils";
import type { HostAsset } from "./utils";

function toActiveScanContext(
  data: {
    scanId: number;
    organizationId: number;
    tenantId?: number;
    status: ActiveScanContext["status"];
    targetRoot: string;
    createdAt: string;
  },
): ActiveScanContext {
  return {
    scanId: data.scanId,
    organizationId: data.organizationId,
    ...(data.tenantId !== undefined ? { tenantId: data.tenantId } : {}),
    status: data.status,
    targetRoot: data.targetRoot,
    createdAt: data.createdAt,
  };
}

function isConnectedMessage(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    value.status === "connected"
  );
}

export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  // Workspace history and active scan results are independent data sources.
  const validatedInitialHosts = InitialHostsSchema.parse(initialHosts);
  const hosts = validatedInitialHosts.hosts;
  const summary = validatedInitialHosts.summary ?? null;
  const [liveHosts, setLiveHosts] = useState<HostAsset[]>([]);
  const [liveSummary, setLiveSummary] = useState<ScanSummary | null>(null);
  const [activeScan, setActiveScan] = useState<ActiveScanContext | null>(null);
  const [livePagination, setLivePagination] = useState<ScanPagination>();
  const [liveFilters, setLiveFilters] = useState<ScanFilterOptions>();
  const [loading, setLoading] = useState(false);

  const activeScanRef = useRef<ActiveScanContext | null>(null);
  const activeScanResolvedRef = useRef(false);
  const pendingEventsRef = useRef<ScannerEvent[]>([]);


  useEffect(() => {
    let cancelled = false;

    const setCurrentActiveScan = (scan: ActiveScanContext | null) => {
      activeScanRef.current = scan;
      setActiveScan(scan);
    };

    const applyEvent = (parsed: ScannerEvent) => {
      const eventType = parsed.event;
      const payload = parsed.payload;

      if (eventType === "scan:started") {
        const startedPayload = ScanStartedPayloadSchema.parse(payload);
        const nextScan = toActiveScanContext({
          scanId: startedPayload.scanId,
          organizationId: startedPayload.organizationId,
          ...(parsed.tenantId !== undefined ? { tenantId: parsed.tenantId } : {}),
          status: startedPayload.status,
          targetRoot: startedPayload.targetRoot,
          createdAt: startedPayload.createdAt,
        });

        if (activeScanRef.current?.scanId !== nextScan.scanId) {
          setLiveHosts([]);
          setLiveSummary(null);
          setLivePagination(undefined);
          setLiveFilters(undefined);
        }

        setCurrentActiveScan(nextScan);
        setLoading(true);
        return;
      }

      const rawEventScanId = payload.scanId ?? parsed.scanId;
      if (
        typeof rawEventScanId !== "number" ||
        !Number.isSafeInteger(rawEventScanId) ||
        rawEventScanId <= 0
      ) {
        return;
      }

      const currentScan = activeScanRef.current;
      if (!currentScan || rawEventScanId !== currentScan.scanId) return;

      if (eventType === "host:discovered" || eventType === "host:updated") {
        if (currentScan.status !== "running") return;

        const incomingHost = parseScannerHost(payload);
        if (incomingHost.scanId !== currentScan.scanId) return;

        setLiveHosts((previous) => {
          const existingIndex = previous.findIndex((host) => host.host === incomingHost.host);
          if (existingIndex < 0) return [incomingHost, ...previous];

          return previous.map((host) =>
            host.host === incomingHost.host
              ? { ...host, ...incomingHost }
              : host,
          );
        });
        setLoading(true);
        return;
      }

      if (
        parsed.status === "completed" ||
        eventType === "scan:finished" ||
        eventType === "scan:completed"
      ) {
        setCurrentActiveScan({ ...currentScan, status: "completed" });

        const summaryResult = ScanSummarySchema.safeParse(parsed.summary ?? payload.summary);
        if (summaryResult.success) {
          setLiveSummary(summaryResult.data);
        } else {
          toast.error("Scan completed, but its summary could not be loaded");
        }

        setLoading(false);
        return;
      }

      if (eventType === "scan:failed" || parsed.status === "failed") {
        setCurrentActiveScan({ ...currentScan, status: "failed" });
        setLoading(false);
        toast.error("The scan could not be finalized");
      }
    };

    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });

    activeScanResolvedRef.current = false;

    const handleMessage = (event: MessageEvent<string>) => {
      try {
        const rawMessage: unknown = JSON.parse(event.data);
        if (isConnectedMessage(rawMessage)) return;

        const parsed = ScannerEventSchema.parse(rawMessage);

        if (parsed.event === "scan:started") {
          applyEvent(parsed);
          return;
        }

        if (!activeScanResolvedRef.current && !activeScanRef.current) {
          if (parsed.payload.scanId !== undefined || parsed.scanId !== undefined) {
            pendingEventsRef.current.push(parsed);
          }
          return;
        }

        applyEvent(parsed);
      } catch (error) {
        console.error("Invalid scanner SSE contract:", error);
        toast.error("Received scanner data that does not match the backend contract");
      }
    };

    eventSource.onmessage = handleMessage;
    eventSource.addEventListener("radar_event", handleMessage);
    eventSource.onerror = (error) => {
      console.error("[SSE Proxy Error]:", error);
      if (
        eventSource.readyState === EventSource.CLOSED &&
        activeScanRef.current?.status === "running"
      ) {
        toast.error("Something went wrong while connecting to the scan");
      }
    };

    // Restore the active scan using the backend's current-active response DTO.
    fetch("/api/scan/current-active", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (response): Promise<unknown> => {
        if (!response.ok) {
          throw new Error("Unable to retrieve the current active scan");
        }
        return response.json();
      })
      .then((result) => {
        if (cancelled) return;

        const response = CurrentActiveScanResponseSchema.parse(result);
        const data = response.data;
        if (!data || activeScanRef.current) return;

        const restoredScan = toActiveScanContext({
          scanId: data.scanId,
          organizationId: data.organization_id,
          tenantId: data.tenant_id,
          status: data.status,
          targetRoot: data.target_root,
          createdAt: data.created_at,
        });

        setCurrentActiveScan(restoredScan);
        setLiveHosts(data.hosts);
        setLiveSummary(data.summary);
        setLivePagination(data.pagination);
        setLiveFilters(data.filters);
        setLoading(restoredScan.status === "running");
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("[Scanner] Invalid current-active response contract:", error);
          toast.error("The active scan response does not match the backend contract");
        }
      })
      .finally(() => {
        if (cancelled) return;
        activeScanResolvedRef.current = true;
        const queuedEvents = pendingEventsRef.current.splice(0);
        queuedEvents.forEach(applyEvent);
      });

    return () => {
      cancelled = true;
      eventSource.close();
    };
  }, []);

  const handleStartScan = async (target: string, isOsintMode: boolean) => {
    setLoading(true);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, isOsintMode }),
      });

      const responseBody: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const errorResult = StartScanErrorSchema.safeParse(responseBody);
        const errorData = errorResult.success ? errorResult.data : {};

        if (errorData.requiresVerification) {
          onRequiresValidation?.(
            target,
            errorData.message ||
              "The organization does not exist or has not been verified through the Ownership Challenge.",
          );
          setLoading(false);
          return { success: false, requiresVerification: true };
        }

        if (
          errorData.message ===
          "No perteneces a esta organización o el objetivo no ha sido registrado."
        ) {
          toast.error(
            "This target is managed by an existing organization. Please contact your infrastructure administrator to receive an invitation code/link",
          );
        } else {
          toast.error(errorData.message || "Unable to start scan");
        }

        setLoading(false);
        return { success: false };
      }

      const data = StartScanResponseSchema.parse(responseBody);
      const startedScan = toActiveScanContext({
        scanId: data.scanId,
        organizationId: data.organizationId,
        targetRoot: data.target,
        status: data.scanStatus,
        createdAt: data.createdAt,
      });

      if (activeScanRef.current?.scanId !== startedScan.scanId) {
        setLiveHosts([]);
        setLiveSummary(null);
        setLivePagination(undefined);
        setLiveFilters(undefined);
        activeScanRef.current = startedScan;
        setActiveScan(startedScan);
      }

      return { success: true };
    } catch (error) {
      console.error("Failed to start scan:", error);
      toast.error("Something went wrong while connecting to the server");
      setLoading(false);
      return { success: false };
    }
  };

  return {
    loading,
    hosts,
    summary,
    liveHosts,
    liveSummary,
    activeScan,
    ...(livePagination !== undefined ? { livePagination } : {}),
    ...(liveFilters !== undefined ? { liveFilters } : {}),
    handleStartScan,
  };
}
