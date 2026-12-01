import type { ScanFilterOptions, ScanPagination } from "@/app/types";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import {
  InitialHostsSchema,
  ScanResultsDataSchema,
  parseScannerHost,
} from "@/components/(platform)/dashboard/scannerContracts";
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
};

function getResponseData(value: unknown): unknown {
  if (typeof value === "object" && value !== null && "data" in value) {
    return value.data;
  }
  return value;
}

function parseScanDetails(value: unknown): ScanDetails {
  const responseData = getResponseData(value);
  if (Array.isArray(responseData)) {
    return { hosts: responseData.map(parseScannerHost) };
  }

  const initialHosts = InitialHostsSchema.safeParse(responseData);
  if (initialHosts.success) {
    return {
      scanId: initialHosts.data.scanId,
      hosts: initialHosts.data.hosts,
      pagination: initialHosts.data.pagination,
      filters: initialHosts.data.filters,
    };
  }

  const scanResults = ScanResultsDataSchema.safeParse(responseData);
  if (scanResults.success) {
    return {
      scanId: scanResults.data.scanId,
      hosts: scanResults.data.hosts,
      pagination: scanResults.data.pagination,
      filters: scanResults.data.filters,
    };
  }

  throw new Error("The scan response does not match the expected contract.");
}

function authorizationHeaders(token: string): Headers {
  return new Headers({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });
}

async function fetchScanDetails(scanId: number | undefined, token: string): Promise<ScanDetails> {
  const scanUrl = scanId
    ? `${apiUrl}/api/scan?scanId=${String(scanId)}`
    : `${apiUrl}/api/scan/last`;
  const response = await fetch(scanUrl, {
    cache: scanId !== undefined ? "force-cache" : "no-store",
    ...(scanId !== undefined ? { next: { revalidate: 60 } } : {}),
    headers: authorizationHeaders(token),
  });

  if (response.status === 401 || response.status === 403) {
    throw new PremiumAccessError();
  }
  if (!response.ok) {
    throw new Error(`Scan data request failed with status ${String(response.status)}`);
  }

  return parseScanDetails(await response.json());
}

async function fetchDeltaHistory(domain: string, token: string): Promise<DeltaHistoryItem[]> {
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
    throw new Error(`Historic delta request failed with status ${String(response.status)}`);
  }

  const payload: unknown = await response.json().catch(() => null);
  const parsed = DeltaHistoricResponseSchema.safeParse(payload);
  if (!parsed.success) {
    console.error("[DELTA] Invalid historic response contract:", parsed.error.issues);
    throw new Error("The historic delta response does not match the expected contract.");
  }

  return parsed.data.data;
}

async function fetchDeltaDetails(
  scanId: number,
  token: string,
  history: DeltaHistoryItem[],
): Promise<DeltaDetailItem[]> {
  const parsedRequest = DeltaDetailsRequestSchema.safeParse({ currentScanId: scanId });
  if (!parsedRequest.success) {
    console.error("[DELTA] Invalid details request contract:", parsedRequest.error.issues);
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
    throw new Error(`Delta details request failed with status ${String(response.status)}`);
  }

  const payload: unknown = await response.json().catch(() => null);
  const parsed = DeltaDetailsResponseSchema.safeParse(payload);
  if (!parsed.success) {
    console.error("[DELTA] Invalid details response contract:", parsed.error.issues);
    throw new Error("The delta details response does not match the expected contract.");
  }

  return parsed.data.data;
}

class PremiumAccessError extends Error {
  constructor(readonly history: DeltaHistoryItem[] = []) {
    super("Premium access is required.");
  }
}

function createLockedData(scan: ScanDetails, history: DeltaHistoryItem[] = []): DeltaPageData {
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

export async function getDeltaDashboardData(scanId?: number): Promise<DeltaPageData> {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return { ...emptyData, isError: true };

  let scan: ScanDetails | undefined;
  try {
    scan = await fetchScanDetails(scanId, token);
    const firstHost = scan.hosts[0]?.["host"];
    const parsedDomain = OrganizationDomainSchema.safeParse(firstHost);
    if (!parsedDomain.success) {
      throw new Error("The scan response did not contain a valid domain for delta history.");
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
