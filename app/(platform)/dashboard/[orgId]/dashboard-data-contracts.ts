import type {
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { parseScanResponse } from "@/components/(platform)/dashboard/scannerContracts";

export interface ScanDetails {
  previousAssetsCount: number;
  hosts: HostAsset[];
  summary: ScanSummary | null;
  pagination?: ScanPagination | undefined;
  filters?: ScanFilterOptions | undefined;
}

export function parseScanDetails(value: unknown): ScanDetails {
  const parsed = parseScanResponse(value);
  return {
    previousAssetsCount: parsed.previousAssetsCount,
    hosts: parsed.hosts,
    summary: parsed.summary,
    ...(parsed.pagination ? { pagination: parsed.pagination } : {}),
    ...(parsed.filters ? { filters: parsed.filters } : {}),
  };
}
