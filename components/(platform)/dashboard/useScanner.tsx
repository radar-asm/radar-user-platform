import type {
  ActiveScanContext,
  CurrentActiveScanDTO,
  InitialHosts,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
  UseAsyncScannerLogicReturn,
} from "@/app/types";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { HostAsset } from "./utils";
import { ScanSummarySchema, parseStreamHost } from "./utils";

type ScanEvent = {
  event?: string;
  status?: string;
  tenantId?: number;
  scanId?: number;
  summary?: unknown;
  payload?: Record<string, unknown>;
};

function toActiveScanContext(data: Record<string, unknown>): ActiveScanContext | null {
  const scanId = Number(data.scanId ?? data.id);
  const organizationId = Number(data.organizationId ?? data.organization_id);

  if (
    !Number.isSafeInteger(scanId) ||
    scanId <= 0 ||
    !Number.isSafeInteger(organizationId) ||
    organizationId <= 0
  ) {
    return null;
  }

  const rawStatus = data.status;
  const status: ActiveScanContext["status"] =
    rawStatus === "completed" || rawStatus === "failed" || rawStatus === "cancelled"
      ? rawStatus
      : "running";

  const rawTenantId = data.tenantId ?? data.tenant_id;

  return {
    scanId,
    organizationId,
    ...(Number.isSafeInteger(Number(rawTenantId)) ? { tenantId: Number(rawTenantId) } : {}),
    status,
    targetRoot: String(data.targetRoot ?? data.target_root ?? data.target ?? ""),
    createdAt: String(data.createdAt ?? data.created_at ?? new Date().toISOString()),
  };
}

function parsePersistedHosts(hosts: unknown): HostAsset[] {
  if (!Array.isArray(hosts)) return [];

  return hosts.flatMap((host): HostAsset[] => {
    try {
      return [parseStreamHost(host)];
    } catch (error) {
      console.error("[Scanner] Invalid persisted active-scan host:", error);
      return [];
    }
  });
}

export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  // Workspace history and active scan results are independent data sources.
  const [hosts, setHosts] = useState<HostAsset[]>(initialHosts?.hosts || []);
  const [summary, setSummary] = useState(initialHosts?.summary ?? null);
  const [liveHosts, setLiveHosts] = useState<HostAsset[]>([]);
  const [liveSummary, setLiveSummary] = useState<ScanSummary | null>(null);
  const [activeScan, setActiveScan] = useState<ActiveScanContext | null>(null);
  const [livePagination, setLivePagination] = useState<ScanPagination>();
  const [liveFilters, setLiveFilters] = useState<ScanFilterOptions>();
  const [loading, setLoading] = useState(false);

  const activeScanRef = useRef<ActiveScanContext | null>(null);
  const activeScanResolvedRef = useRef(false);
  const pendingEventsRef = useRef<ScanEvent[]>([]);

  useEffect(() => {
    setHosts(initialHosts?.hosts || []);
    setSummary(initialHosts?.summary ?? null);
  }, [initialHosts]);

  useEffect(() => {
    let cancelled = false;

    const setCurrentActiveScan = (scan: ActiveScanContext | null) => {
      activeScanRef.current = scan;
      setActiveScan(scan);
    };

    const applyEvent = (parsed: ScanEvent) => {
      const eventType = parsed.event;
      const payload = parsed.payload;

      if (eventType === "scan:started") {
        if (!payload) return;

        const nextScan = toActiveScanContext({
          ...payload,
          tenantId: parsed.tenantId,
        });
        if (!nextScan) return;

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

      const eventScanId = Number(payload?.scanId ?? parsed.scanId);
      const currentScan = activeScanRef.current;
      if (!currentScan || !Number.isSafeInteger(eventScanId) || eventScanId !== currentScan.scanId) {
        return;
      }

      if (eventType === "host:discovered" || eventType === "host:updated") {
        if (currentScan.status !== "running" || !payload) return;

        try {
          const incomingHost = parseStreamHost(payload);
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
        } catch (error) {
          console.error("[SSE] Error processing active-scan host:", error);
        }
        return;
      }

      if (
        parsed.status === "completed" ||
        parsed.status === "complete" ||
        eventType === "scan:finished" ||
        eventType === "scan:completed"
      ) {
        const completedScan = { ...currentScan, status: "completed" as const };
        setCurrentActiveScan(completedScan);

        const summaryResult = ScanSummarySchema.safeParse(parsed.summary ?? payload?.summary);
        if (summaryResult.success) {
          setLiveSummary(summaryResult.data);
        } else if (parsed.status === "completed" || parsed.status === "complete") {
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
        const parsed = JSON.parse(event.data) as ScanEvent;
        if (parsed.status === "connected") return;

        if (parsed.event === "scan:started") {
          applyEvent(parsed);
          return;
        }

        if (!activeScanResolvedRef.current && !activeScanRef.current) {
          if (parsed.payload?.scanId !== undefined || parsed.scanId !== undefined) {
            pendingEventsRef.current.push(parsed);
          }
          return;
        }

        applyEvent(parsed);
      } catch (error) {
        console.error("Error processing scanner SSE:", error);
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

    // Restore the active scan and its persisted hosts after a refresh.
    fetch("/api/scan/current-active", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to retrieve the current active scan");
        }
        return response.json();
      })
      .then((result: { data?: CurrentActiveScanDTO | null }) => {
        if (cancelled) return;

        const data = result?.data;
        if (!data || activeScanRef.current) return;

        const restoredScan = toActiveScanContext(data as unknown as Record<string, unknown>);
        if (!restoredScan) return;

        setCurrentActiveScan(restoredScan);
        setLiveHosts(parsePersistedHosts(data.hosts));
        setLiveSummary(data.summary ?? null);
        setLivePagination(data.pagination);
        setLiveFilters(data.filters);
        setLoading(restoredScan.status === "running");
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("[Scanner] Error restoring active scan:", error);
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

      const data: {
        requiresVerification?: boolean;
        error?: string;
        message?: string;
        scanId?: number;
        organizationId?: number;
        target?: string;
        targetRoot?: string;
        scanStatus?: ActiveScanContext["status"];
        createdAt?: string;
      } = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.requiresVerification) {
          onRequiresValidation?.(
            target,
            data.message ||
            "The organization does not exist or has not been verified through the Ownership Challenge.",
          );
          setLoading(false);
          return { success: false, requiresVerification: true };
        }

        if (data.message === "No perteneces a esta organización o el objetivo no ha sido registrado.") {
          toast.error(
            "This target is managed by an existing organization. Please contact your infrastructure administrator to receive an invitation code/link",
          );
        } else {
          toast.error(data.message || "Unable to start scan");
        }

        setLoading(false);
        return { success: false };
      }

      const startedScan = toActiveScanContext({
        scanId: data.scanId ?? 0,
        organizationId: data.organizationId ?? 0,
        targetRoot: data.targetRoot ?? data.target ?? target,
        status: data.scanStatus ?? "running",
        createdAt: data.createdAt ?? new Date().toISOString(),
      });

      if (startedScan && activeScanRef.current?.scanId !== startedScan.scanId) {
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
