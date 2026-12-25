import type { ScanPagination } from "@/app/types";
import {
  appendScanFilters,
  type FilterSelections,
} from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import { parseScanIpGroupsResponse, parseScanResponse } from "@/components/(platform)/dashboard/scannerContracts";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";

export interface IpGroup {
  ip: string;
  subdomainCount: number;
  asn: string | null;
}

export interface ChildPageState {
  pagination: ScanPagination;
  error: string | null;
}

interface IpGroupedDataTableProps {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

export const PAGE_LIMIT = 50;

function getErrorMessage(value: unknown, fallback: string): string {
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return fallback;
}

function buildQuery(
  scanId: number | string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
  ip?: string,
): string {
  const params = new URLSearchParams({
    scanId: String(scanId),
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (ip) params.set("ip", ip);
  appendScanFilters(params, includeFilters, excludeFilters);
  return params.toString();
}

export async function readIpGroups(
  scanId: number | string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
): Promise<{
  ips: IpGroup[];
  pagination: ScanPagination;
}> {
  const query = buildQuery(scanId, page, includeFilters, excludeFilters);
  const response = await fetch(`/api/scan/flat-view?${query}`, {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(body, "Unable to load IP groups."));
  }
  return parseScanIpGroupsResponse(body);
}

export async function readIpHosts(
  scanId: number | string,
  ip: string,
  page: number,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
) {
  const query = buildQuery(
    scanId,
    page,
    includeFilters,
    excludeFilters,
    ip,
  );
  const response = await fetch(`/api/scan/ip/hosts?${query}`, {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(body, "Unable to load subdomains."));
  }
  return parseScanResponse(body);
}

