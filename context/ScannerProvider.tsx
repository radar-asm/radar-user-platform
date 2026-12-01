"use client";

import type {
  ActiveScanContext,
  InitialHosts,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import { useAsyncScannerLogic } from "@/components/(platform)/dashboard/useScanner";
import React, { createContext, useCallback, useContext, useState } from "react";
import { useOrganization } from "./organizationProvider";

const EMPTY_INITIAL_HOSTS: InitialHosts = {
  scanId: 0,
  targetRoot: "",
  previousAssetsCount: 0,
  hosts: [],
};

interface ScannerContextValue {
  hosts: InitialHosts["hosts"];
  loading: boolean;
  summary: ScanSummary | null;
  liveSummary: ScanSummary | null;
  liveHosts: InitialHosts["hosts"];
  activeScan: ActiveScanContext | null;
  livePagination?: ScanPagination | undefined;
  liveFilters?: ScanFilterOptions | undefined;
  hasStartedScan: boolean;
  startScan: (target: string, isOsintMode: boolean) => Promise<void>;
  hydrateInitialHosts: (data: InitialHosts) => void;
}

const ScannerContext = createContext<ScannerContextValue | undefined>(
  undefined,
);

export function ScannerProvider({ children }: { children: React.ReactNode }) {
  const { requestValidation } = useOrganization();
  const [initialData, setInitialData] =
    useState<InitialHosts>(EMPTY_INITIAL_HOSTS);
  const [hasStartedScan, setHasStartedScan] = useState(false);

  const handleRequiresValidation = useCallback(
    (domain: string, message: string) => {
      requestValidation(domain, message);
    },
    [requestValidation],
  );

  const {
    loading,
    hosts,
    summary,
    liveSummary,
    liveHosts,
    activeScan,
    livePagination,
    liveFilters,
    handleStartScan,
  } = useAsyncScannerLogic(initialData, handleRequiresValidation);

  const startScan = useCallback(
    async (target: string, isOsintMode: boolean) => {
      setHasStartedScan(true);
      await handleStartScan(target, isOsintMode);
    },
    [handleStartScan],
  );

  const hydrateInitialHosts = useCallback((data: InitialHosts) => {
    setInitialData(data);
    setHasStartedScan(false);
  }, []);

  return (
    <ScannerContext.Provider
      value={{
        hosts,
        loading,
        summary,
        liveSummary,
        liveHosts,
        activeScan,
        livePagination,
        liveFilters,
        hasStartedScan,
        startScan,
        hydrateInitialHosts,
      }}
    >
      {children}
    </ScannerContext.Provider>
  );
}

export function useScanner() {
  const context = useContext(ScannerContext);
  if (!context) {
    throw new Error("useScanner debe usarse dentro de un ScannerProvider");
  }
  return context;
}
