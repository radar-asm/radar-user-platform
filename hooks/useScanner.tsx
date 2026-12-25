import type { InitialHosts, UseAsyncScannerLogicReturn } from "@/app/types";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  commitScannerRuntimeState,
  useScannerEventConnection,
} from "../components/(platform)/dashboard/scannerConnection";
import {
  InitialHostsSchema,
  StartScanErrorSchema,
  StartScanRequestSchema,
  StartScanResponseSchema,
} from "../components/(platform)/dashboard/scannerContracts";
import type { ScannerRuntimeState } from "../components/(platform)/dashboard/scannerEventState";
import { createInitialScannerRuntimeState } from "../components/(platform)/dashboard/scannerEventState";

type StartScanResult =
  { success: false; requiresVerification?: boolean } | { success: true };

function getErrorMessage(
  message: string | undefined,
  fallback: string,
): string {
  return message !== undefined && message.length > 0 ? message : fallback;
}

function handleRejectedScan(
  responseBody: unknown,
  target: string,
  onRequiresValidation: ((domain: string, message: string) => void) | undefined,
  runtimeStateRef: { current: ScannerRuntimeState },
  setRuntimeState: (state: ScannerRuntimeState) => void,
): StartScanResult {
  const parsedError = StartScanErrorSchema.safeParse(responseBody);
  const errorData = parsedError.success ? parsedError.data : {};

  if (errorData.requiresVerification) {
    onRequiresValidation?.(
      target,
      getErrorMessage(
        errorData.message,
        "The organization does not exist or has not been verified through the Ownership Challenge.",
      ),
    );
    commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
      ...runtimeStateRef.current,
      loading: false,
    });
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
    toast.error(getErrorMessage(errorData.message, "Unable to start scan"));
  }

  commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
    ...runtimeStateRef.current,
    loading: false,
  });
  return { success: false };
}

async function requestScanStart(
  target: string,
  isOsintMode: boolean,
  onRequiresValidation: ((domain: string, message: string) => void) | undefined,
  runtimeStateRef: { current: ScannerRuntimeState },
  setRuntimeState: (state: ScannerRuntimeState) => void,
): Promise<StartScanResult> {
  const requestBody = StartScanRequestSchema.parse({ target, isOsintMode });
  const response = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });
  const responseBody: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    return handleRejectedScan(
      responseBody,
      target,
      onRequiresValidation,
      runtimeStateRef,
      setRuntimeState,
    );
  }

  const data = StartScanResponseSchema.parse(responseBody);
  if (runtimeStateRef.current.activeScan?.scanId !== data.scanId) {
    const startedScan = {
      scanId: data.scanId,
      organizationId: data.organizationId,
      status: data.scanStatus,
      targetRoot: data.target,
      createdAt: data.createdAt,
    };
    commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
      ...runtimeStateRef.current,
      activeScan: startedScan,
      liveHosts: [],
      liveSummary: null,
      livePagination: undefined,
      liveFilters: undefined,
    });
  }

  return { success: true };
}

export function useAsyncScannerLogic(
  initialHosts: InitialHosts,
  onRequiresValidation?: (domain: string, message: string) => void,
): UseAsyncScannerLogicReturn {
  const validatedInitialHosts = InitialHostsSchema.parse(initialHosts);
  const [runtimeState, setRuntimeState] = useState<ScannerRuntimeState>(
    createInitialScannerRuntimeState,
  );
  const runtimeStateRef = useRef(runtimeState);
  useScannerEventConnection(runtimeStateRef, setRuntimeState);

  const handleStartScan = async (
    target: string,
    isOsintMode: boolean,
  ): Promise<StartScanResult> => {
    commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
      ...runtimeStateRef.current,
      loading: true,
    });

    try {
      return await requestScanStart(
        target,
        isOsintMode,
        onRequiresValidation,
        runtimeStateRef,
        setRuntimeState,
      );
    } catch (error: unknown) {
      console.error("Failed to start scan:", error);
      toast.error("Something went wrong while connecting to the server");
      commitScannerRuntimeState(runtimeStateRef, setRuntimeState, {
        ...runtimeStateRef.current,
        loading: false,
      });
      return { success: false };
    }
  };

  return {
    loading: runtimeState.loading,
    hosts: validatedInitialHosts.hosts,
    summary: validatedInitialHosts.summary ?? null,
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
