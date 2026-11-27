import type {
  ActiveScanContext,
  InitialHosts,
  UseAsyncScannerLogicReturn,
} from "@/app/types";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CurrentActiveScanResponseSchema,
  InitialHostsSchema,
  parseScannerSseMessage,
  StartScanErrorSchema,
  StartScanRequestSchema,
  StartScanResponseSchema,
  type ScannerEvent,
} from "./scannerContracts";
import {
  createInitialScannerRuntimeState,
  transitionScannerEvent,
} from "./scannerEventState";
import type { ScannerRuntimeState } from "./scannerEventState";

export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  // Workspace history and active scan results are independent data sources.
  const validatedInitialHosts = InitialHostsSchema.parse(initialHosts);
  const hosts = validatedInitialHosts.hosts;
  const summary = validatedInitialHosts.summary ?? null;
  const [runtimeState, setRuntimeState] = useState<ScannerRuntimeState>(
    createInitialScannerRuntimeState,
  );
  const runtimeStateRef = useRef(runtimeState);
  const activeScanResolvedRef = useRef(false);
  const pendingEventsRef = useRef<ScannerEvent[]>([]);

  const commitRuntimeState = (nextState: ScannerRuntimeState): void => {
    runtimeStateRef.current = nextState;
    setRuntimeState(nextState);
  };


  useEffect(() => {
    let cancelled = false;

    const applyEvent = (parsed: ScannerEvent) => {
      const transition = transitionScannerEvent(runtimeStateRef.current, parsed);
      commitRuntimeState(transition.state);
      if (transition.notification) toast.error(transition.notification);
    };

    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });

    activeScanResolvedRef.current = false;

    const handleMessage = (event: MessageEvent<string>) => {
      try {
        const message = parseScannerSseMessage(event.data);
        if (message.kind === "connected") return;

        const parsed = message.event;

        if (parsed.event === "scan:started") {
          applyEvent(parsed);
          return;
        }

        if (!activeScanResolvedRef.current && !runtimeStateRef.current.activeScan) {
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
        runtimeStateRef.current.activeScan?.status === "running"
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
        if (!data || runtimeStateRef.current.activeScan) return;

        const restoredScan: ActiveScanContext = {
          scanId: data.scanId,
          organizationId: data.organization_id,
          tenantId: data.tenant_id,
          status: data.status,
          targetRoot: data.target_root,
          createdAt: data.created_at,
        };

        commitRuntimeState({
          ...runtimeStateRef.current,
          activeScan: restoredScan,
          liveHosts: data.hosts,
          liveSummary: data.summary,
          livePagination: data.pagination,
          liveFilters: data.filters,
          loading: restoredScan.status === "running",
        });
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
    commitRuntimeState({ ...runtimeStateRef.current, loading: true });

    try {
      const requestBody = StartScanRequestSchema.parse({ target, isOsintMode });
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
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
          commitRuntimeState({ ...runtimeStateRef.current, loading: false });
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

        commitRuntimeState({ ...runtimeStateRef.current, loading: false });
        return { success: false };
      }

      const data = StartScanResponseSchema.parse(responseBody);
      const startedScan: ActiveScanContext = {
        scanId: data.scanId,
        organizationId: data.organizationId,
        status: data.scanStatus,
        targetRoot: data.target,
        createdAt: data.createdAt,
      };

      if (runtimeStateRef.current.activeScan?.scanId !== startedScan.scanId) {
        commitRuntimeState({
          ...runtimeStateRef.current,
          activeScan: startedScan,
          liveHosts: [],
          liveSummary: null,
          livePagination: undefined,
          liveFilters: undefined,
        });
      }

      return { success: true };
    } catch (error) {
      console.error("Failed to start scan:", error);
      toast.error("Something went wrong while connecting to the server");
      commitRuntimeState({ ...runtimeStateRef.current, loading: false });
      return { success: false };
    }
  };

  return {
    loading: runtimeState.loading,
    hosts,
    summary,
    liveHosts: runtimeState.liveHosts,
    liveSummary: runtimeState.liveSummary,
    activeScan: runtimeState.activeScan,
    ...(runtimeState.livePagination !== undefined
      ? { livePagination: runtimeState.livePagination }
      : {}),
    ...(runtimeState.liveFilters !== undefined
      ? { liveFilters: runtimeState.liveFilters }
      : {}),
    handleStartScan,
  };
}
