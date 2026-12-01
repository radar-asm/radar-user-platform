import type {
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import {
  InitialHostsSchema,
  ScanResultsDataSchema,
  parseScannerHost,
} from "@/components/(platform)/dashboard/scannerContracts";

export interface ScanDetails {
  previousAssetsCount: number;
  hosts: HostAsset[];
  summary: ScanSummary | null;
  pagination?: ScanPagination | undefined;
  filters?: ScanFilterOptions | undefined;
}

function getResponseData(value: unknown): unknown {
  if (typeof value === "object" && value !== null && "data" in value) {
    return value.data;
  }
  return value;
}

export function parseScanDetails(value: unknown): ScanDetails {
  const responseData = getResponseData(value);
  if (Array.isArray(responseData)) {
    return {
      previousAssetsCount: 0,
      hosts: responseData.map(parseScannerHost),
      summary: null,
    };
  }

  const initialHosts = InitialHostsSchema.safeParse(responseData);
  if (initialHosts.success) {
    return {
      previousAssetsCount: initialHosts.data.previousAssetsCount,
      hosts: initialHosts.data.hosts,
      summary: initialHosts.data.summary ?? null,
      ...(initialHosts.data.pagination ? { pagination: initialHosts.data.pagination } : {}),
      ...(initialHosts.data.filters ? { filters: initialHosts.data.filters } : {}),
    };
  }

  const scanResults = ScanResultsDataSchema.safeParse(responseData);
  if (scanResults.success) {
    return {
      previousAssetsCount: 0,
      hosts: scanResults.data.hosts,
      summary: scanResults.data.summary,
      pagination: scanResults.data.pagination,
      filters: scanResults.data.filters,
    };
  }

  throw new Error("The scan response does not match the expected contract.");
}
