import type { ActiveScanContext } from "@/app/types";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  CurrentActiveScanResponseSchema,
  parseScannerSseMessage,
} from "./scannerContracts";
import type { ScannerEvent } from "./scannerContracts";
import { transitionScannerEvent } from "./scannerEventState";
import type { ScannerRuntimeState } from "./scannerEventState";

interface RuntimeStateRef {
  current: ScannerRuntimeState;
}

type RuntimeStateSetter = (state: ScannerRuntimeState) => void;

export function commitScannerRuntimeState(
  runtimeStateRef: RuntimeStateRef,
  setRuntimeState: RuntimeStateSetter,
  nextState: ScannerRuntimeState,
): void {
  runtimeStateRef.current = nextState;
  setRuntimeState(nextState);
}

function applyScannerEvent(
  parsed: ScannerEvent,
  runtimeStateRef: RuntimeStateRef,
  setRuntimeState: RuntimeStateSetter,
): void {
  const transition = transitionScannerEvent(runtimeStateRef.current, parsed);
  commitScannerRuntimeState(runtimeStateRef, setRuntimeState, transition.state);
  if (transition.notification) toast.error(transition.notification);
}

function handleScannerMessage(
  event: MessageEvent<string>,
  runtimeStateRef: RuntimeStateRef,
  setRuntimeState: RuntimeStateSetter,
  activeScanResolvedRef: { current: boolean },
  pendingEventsRef: { current: ScannerEvent[] },
): void {
  try {
    const message = parseScannerSseMessage(event.data);
    if (message.kind === "connected") return;

    const parsed = message.event;
    if (parsed.event === "scan:started") {
      applyScannerEvent(parsed, runtimeStateRef, setRuntimeState);
      return;
    }

    if (!activeScanResolvedRef.current && !runtimeStateRef.current.activeScan) {
      if (
        parsed.payload["scanId"] !== undefined ||
        parsed.scanId !== undefined
      ) {
        pendingEventsRef.current.push(parsed);
      }
      return;
    }

    applyScannerEvent(parsed, runtimeStateRef, setRuntimeState);
  } catch (error: unknown) {
    console.error("Invalid scanner SSE contract:", error);
    toast.error(
      "Received scanner data that does not match the backend contract",
    );
  }
}

async function restoreActiveScan(
  runtimeStateRef: RuntimeStateRef,
  setRuntimeState: RuntimeStateSetter,
  isCancelled: () => boolean,
  activeScanResolvedRef: { current: boolean },
  pendingEventsRef: { current: ScannerEvent[] },
): Promise<void> {
  try {
    const response = await fetch("/api/scan/current-active", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!response.ok) {
      throw new Error("Unable to retrieve the current active scan");
    }

    const result: unknown = await response.json();
    if (isCancelled()) return;

    const parsed = CurrentActiveScanResponseSchema.parse(result);
    const data = parsed.data;
    if (!data || runtimeStateRef.current.activeScan) return;

    const restoredScan: ActiveScanContext = {
      scanId: data.scanId,
      organizationId: data.organization_id,
      tenantId: data.tenant_id,
      status: data.status,
      targetRoot: data.target_root,
      createdAt: data.created_at,
    };
    commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
      ...runtimeStateRef.current,
      activeScan: restoredScan,
      liveHosts: data.hosts,
      liveSummary: data.summary,
      livePagination: data.pagination,
      liveFilters: data.filters,
      loading: restoredScan.status === "running",
    });
  } finally {
    if (isCancelled()) return;
    activeScanResolvedRef.current = true;
    pendingEventsRef.current.splice(0).forEach((event) => {
      applyScannerEvent(event, runtimeStateRef, setRuntimeState);
    });
  }
}

export function useScannerEventConnection(
  runtimeStateRef: RuntimeStateRef,
  setRuntimeState: RuntimeStateSetter,
): void {
  const activeScanResolvedRef = useRef(false);
  const pendingEventsRef = useRef<ScannerEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    const eventSource = new EventSource("/api/events", {
      withCredentials: true,
    });
    const handleMessage = (event: MessageEvent<string>) => {
      handleScannerMessage(
        event,
        runtimeStateRef,
        setRuntimeState,
        activeScanResolvedRef,
        pendingEventsRef,
      );
    };

    activeScanResolvedRef.current = false;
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

    void restoreActiveScan(
      runtimeStateRef,
      setRuntimeState,
      () => cancelled,
      activeScanResolvedRef,
      pendingEventsRef,
    ).catch((error: unknown) => {
      if (!cancelled) {
        console.error(
          "[Scanner] Invalid current-active response contract:",
          error,
        );
        toast.error(
          "The active scan response does not match the backend contract",
        );
      }
    });

    return () => {
      cancelled = true;
      eventSource.close();
    };
  }, [runtimeStateRef, setRuntimeState]);
}
