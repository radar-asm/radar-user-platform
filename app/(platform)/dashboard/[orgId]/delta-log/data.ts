import type { ScanFilterOptions, ScanPagination } from "@/app/types";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { parseScanResponse } from "@/components/(platform)/dashboard/scannerContracts";
import { apiUrl } from "@/helpers/dictionary";
import {
  DeltaDetailsRequestSchema,
  DeltaDetailsResponseSchema,
  DeltaHistoricResponseSchema,
} from "@/lib/delta/contracts";
import type { DeltaDetailItem, DeltaHistoryItem } from "@/lib/delta/contracts";
import { OrganizationDomainSchema } from "@/lib/organizations/contracts";
import { cookies } from "next/headers";

export interface DeltaPageData {
  hosts: HostAsset[];
  scanId?: number | undefined;
  pagination?: ScanPagination | undefined;
  filters?: ScanFilterOptions | undefined;
  history: DeltaHistoryItem[];
  deltaDetails: DeltaDetailItem[];
  isPremiumLocked: boolean;
  isError: boolean;
  isEmpty: boolean;
}

interface ScanDetails {
  scanId?: number | undefined;
  hosts: HostAsset[];
  pagination?: ScanPagination | undefined;
  filters?: ScanFilterOptions | undefined;
}

const emptyData: DeltaPageData = {
  hosts: [],
  history: [],
  deltaDetails: [],
  isPremiumLocked: false,
  isError: false,
  isEmpty: false,
};

function parseScanDetails(value: unknown): ScanDetails {
  const parsed = parseScanResponse(value);
  return {
    ...(parsed.scanId !== undefined ? { scanId: parsed.scanId } : {}),
    hosts: parsed.hosts,
    ...(parsed.pagination ? { pagination: parsed.pagination } : {}),
    ...(parsed.filters ? { filters: parsed.filters } : {}),
  };
}

function authorizationHeaders(token: string): Headers {
  return new Headers({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });
}

async function fetchScanDetails(
  organizationId: number,
  scanId: number | undefined,
  token: string,
): Promise<ScanDetails | null> {
  const scanUrl = scanId
    ? `${apiUrl}/api/scan?scanId=${String(scanId)}`
    : `${apiUrl}/api/scan/last?organizationId=${String(organizationId)}`;
  const response = await fetch(scanUrl, {
    cache: scanId !== undefined ? "force-cache" : "no-store",
    ...(scanId !== undefined ? { next: { revalidate: 60 } } : {}),
    headers: authorizationHeaders(token),
  });

  if (response.status === 401 || response.status === 403) {
    throw new PremiumAccessError();
  }
  if (!response.ok) {
    throw new Error(
      `Scan data request failed with status ${String(response.status)}`,
    );
  }

  const payload: unknown = await response.json();
  // The API answers `null` when the organization has no completed scan yet.
  if (payload === null) return null;

  return parseScanDetails(payload);
}

async function fetchDeltaHistory(
  domain: string,
  token: string,
): Promise<DeltaHistoryItem[]> {
  const response = await fetch(
    `${apiUrl}/api/delta/historic?domain=${encodeURIComponent(domain)}`,
    {
      method: "GET",
      headers: authorizationHeaders(token),
      cache: "force-cache",
      next: { revalidate: 60 },
    },
  );

  if (response.status === 403) {
    throw new PremiumAccessError();
  }
  if (!response.ok) {
    throw new Error(
      `Historic delta request failed with status ${String(response.status)}`,
    );
  }

  const payload: unknown = await response.json().catch(() => null);
  const parsed = DeltaHistoricResponseSchema.safeParse(payload);
  if (!parsed.success) {
    console.error(
      "[DELTA] Invalid historic response contract:",
      parsed.error.issues,
    );
    throw new Error(
      "The historic delta response does not match the expected contract.",
    );
  }

  return parsed.data.data;
}

async function fetchDeltaDetails(
  scanId: number,
  token: string,
  history: DeltaHistoryItem[],
): Promise<DeltaDetailItem[]> {
  const parsedRequest = DeltaDetailsRequestSchema.safeParse({
    currentScanId: scanId,
  });
  if (!parsedRequest.success) {
    console.error(
      "[DELTA] Invalid details request contract:",
      parsedRequest.error.issues,
    );
    throw new Error("The scan ID does not match the delta request contract.");
  }

  const response = await fetch(`${apiUrl}/api/delta`, {
    method: "POST",
    headers: authorizationHeaders(token),
    body: JSON.stringify(parsedRequest.data),
    cache: "no-store",
  });

  if (response.status === 403) {
    throw new PremiumAccessError(history);
  }
  if (!response.ok) {
    throw new Error(
      `Delta details request failed with status ${String(response.status)}`,
    );
  }

  const payload: unknown = await response.json().catch(() => null);
  const parsed = DeltaDetailsResponseSchema.safeParse(payload);
  if (!parsed.success) {
    console.error(
      "[DELTA] Invalid details response contract:",
      parsed.error.issues,
    );
    throw new Error(
      "The delta details response does not match the expected contract.",
    );
  }

  return parsed.data.data;
}

class PremiumAccessError extends Error {
  constructor(readonly history: DeltaHistoryItem[] = []) {
    super("Premium access is required.");
  }
}

function createLockedData(
  scan: ScanDetails,
  history: DeltaHistoryItem[] = [],
): DeltaPageData {
  return {
    ...emptyData,
    hosts: scan.hosts,
    scanId: scan.scanId,
    pagination: scan.pagination,
    filters: scan.filters,
    history,
    isPremiumLocked: true,
  };
}

async function loadDeltaData(
  scan: ScanDetails,
  scanId: number | undefined,
  token: string,
): Promise<DeltaPageData> {
  const firstHost = scan.hosts[0]?.host;
  const parsedDomain = OrganizationDomainSchema.safeParse(firstHost);
  if (!parsedDomain.success) {
    throw new Error(
      "The scan response did not contain a valid domain for delta history.",
    );
  }

  const history = await fetchDeltaHistory(parsedDomain.data, token);
  const activeScanId = scanId ?? scan.scanId;
  if (activeScanId === undefined) {
    throw new Error("The scan response did not contain a valid scan ID.");
  }

  const deltaDetails = await fetchDeltaDetails(activeScanId, token, history);
  return {
    ...emptyData,
    ...scan,
    scanId: activeScanId,
    history,
    deltaDetails,
  };
}

export async function getDeltaDashboardData(
  organizationId: number,
  scanId?: number,
): Promise<DeltaPageData> {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return { ...emptyData, isError: true };

  let scan: ScanDetails | null = null;
  try {
    scan = await fetchScanDetails(organizationId, scanId, token);
    if (!scan || scan.hosts.length === 0) {
      return { ...emptyData, isEmpty: true };
    }
    return await loadDeltaData(scan, scanId, token);
  } catch (error) {
    if (error instanceof PremiumAccessError) {
      return scan
        ? createLockedData(scan, error.history)
        : { ...emptyData, isPremiumLocked: true };
    }
    console.error("[DELTA PAGE] Failed to load delta data:", error);
    return { ...emptyData, isError: true };
  }
}
