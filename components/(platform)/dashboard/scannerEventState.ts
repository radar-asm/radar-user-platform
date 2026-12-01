import type {
  ActiveScanContext,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import {
  ScanStartedPayloadSchema,
  type ScannerEvent,
  parseScannerHost,
} from "./scannerContracts";
import { ScanSummarySchema } from "./utils";
import type { HostAsset } from "./utils";

export interface ScannerRuntimeState {
  activeScan: ActiveScanContext | null;
  liveHosts: HostAsset[];
  liveSummary: ScanSummary | null;
  livePagination: ScanPagination | undefined;
  liveFilters: ScanFilterOptions | undefined;
  loading: boolean;
}

export interface ScannerEventTransition {
  state: ScannerRuntimeState;
  notification?: string;
}

export function createInitialScannerRuntimeState(): ScannerRuntimeState {
  return {
    activeScan: null,
    liveHosts: [],
    liveSummary: null,
    livePagination: undefined,
    liveFilters: undefined,
    loading: false,
  };
}

function toActiveScanContext(data: {
  scanId: number;
  organizationId: number;
  tenantId?: number;
  status: ActiveScanContext["status"];
  targetRoot: string;
  createdAt: string;
}): ActiveScanContext {
  return {
    scanId: data.scanId,
    organizationId: data.organizationId,
    ...(data.tenantId !== undefined ? { tenantId: data.tenantId } : {}),
    status: data.status,
    targetRoot: data.targetRoot,
    createdAt: data.createdAt,
  };
}

/**
 * Applies one validated backend event to the frontend's live scan state.
 * This is deliberately pure so event ordering and stale-scan behavior can be
 * tested without mocking React or EventSource.
 */
export function transitionScannerEvent(
  state: ScannerRuntimeState,
  parsed: ScannerEvent,
): ScannerEventTransition {
  if (parsed.event === "scan:started") {
    return transitionStartedScan(state, parsed);
  }

  const currentScan = getCurrentScanForEvent(state, parsed);
  if (!currentScan) return { state };

  if (parsed.event === "host:discovered" || parsed.event === "host:updated") {
    return transitionHostEvent(state, currentScan, parsed);
  }
  if (isCompletionEvent(parsed)) {
    return transitionCompletedScan(state, currentScan, parsed);
  }
  if (parsed.event === "scan:failed" || parsed.status === "failed") {
    return {
      state: {
        ...state,
        activeScan: { ...currentScan, status: "failed" },
        loading: false,
      },
      notification: "The scan could not be finalized",
    };
  }

  return { state };
}

function transitionStartedScan(
  state: ScannerRuntimeState,
  parsed: ScannerEvent,
): ScannerEventTransition {
  const startedPayload = ScanStartedPayloadSchema.parse(parsed.payload);
  const nextScan = toActiveScanContext({
    scanId: startedPayload.scanId,
    organizationId: startedPayload.organizationId,
    ...(parsed.tenantId !== undefined ? { tenantId: parsed.tenantId } : {}),
    status: startedPayload.status,
    targetRoot: startedPayload.targetRoot,
    createdAt: startedPayload.createdAt,
  });
  const isNewScan = state.activeScan?.scanId !== nextScan.scanId;

  return {
    state: {
      ...state,
      ...(isNewScan
        ? {
            liveHosts: [],
            liveSummary: null,
            livePagination: undefined,
            liveFilters: undefined,
          }
        : {}),
      activeScan: nextScan,
      loading: true,
    },
  };
}

function getCurrentScanForEvent(
  state: ScannerRuntimeState,
  parsed: ScannerEvent,
): ActiveScanContext | null {
  const { scanId: payloadScanId } = parsed.payload;
  const rawScanId = payloadScanId ?? parsed.scanId;
  if (
    typeof rawScanId !== "number" ||
    !Number.isSafeInteger(rawScanId) ||
    rawScanId <= 0 ||
    rawScanId !== state.activeScan?.scanId
  ) {
    return null;
  }

  return state.activeScan;
}

function transitionHostEvent(
  state: ScannerRuntimeState,
  currentScan: ActiveScanContext,
  parsed: ScannerEvent,
): ScannerEventTransition {
  if (currentScan.status !== "running") return { state };

  const incomingHost = parseScannerHost(parsed.payload);
  if (incomingHost.scanId !== currentScan.scanId) return { state };

  const existingIndex = state.liveHosts.findIndex(
    (host) => host.host === incomingHost.host,
  );
  const liveHosts =
    existingIndex < 0
      ? [incomingHost, ...state.liveHosts]
      : state.liveHosts.map((host) =>
          host.host === incomingHost.host ? { ...host, ...incomingHost } : host,
        );

  return {
    state: {
      ...state,
      liveHosts,
      loading: true,
    },
  };
}

function isCompletionEvent(parsed: ScannerEvent): boolean {
  return (
    parsed.status === "completed" ||
    parsed.event === "scan:finished" ||
    parsed.event === "scan:completed"
  );
}

function transitionCompletedScan(
  state: ScannerRuntimeState,
  currentScan: ActiveScanContext,
  parsed: ScannerEvent,
): ScannerEventTransition {
  const summaryResult = ScanSummarySchema.safeParse(
    parsed.summary ?? parsed.payload["summary"],
  );
  const completedState: ScannerRuntimeState = {
    ...state,
    activeScan: { ...currentScan, status: "completed" },
    loading: false,
  };

  if (!summaryResult.success) {
    return {
      state: completedState,
      notification: "Scan completed, but its summary could not be loaded",
    };
  }

  return {
    state: {
      ...completedState,
      liveSummary: summaryResult.data,
    },
  };
}
