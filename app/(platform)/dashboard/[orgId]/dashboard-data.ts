import type {
  InitialHosts,
  MyOrganizationScan,
  OrganizationDTO,
} from "@/app/types";
import { apiUrl, TENANT_TYPES } from "@/helpers/dictionary";
import { verifySessionToken } from "@/lib/auth/session";
import type { DeltaDetailItem, DeltaHistoryItem } from "@/lib/delta/contracts";
import {
  DeltaDetailsRequestSchema,
  DeltaDetailsResponseSchema,
  DeltaHistoricResponseSchema,
} from "@/lib/delta/contracts";
import {
  OrganizationDomainSchema,
  OrganizationIdParamSchema,
  OrganizationListResponseSchema,
  parseMyOrganizationScans,
} from "@/lib/organizations/contracts";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { ScanDetails } from "./dashboard-data-contracts";
import { parseScanDetails } from "./dashboard-data-contracts";

type DashboardDeltaData = InitialHosts & {
  history: DeltaHistoryItem[];
  deltaDetails: DeltaDetailItem[];
  isPremiumLocked?: boolean | undefined;
  isError?: boolean | undefined;
};

interface ScanResultOptions {
  scanId: number;
  rootDomain: string;
  scan: ScanDetails;
  history?: DeltaHistoryItem[];
  deltaDetails?: DeltaDetailItem[];
  isPremiumLocked?: boolean;
}

type DashboardPageData =
  | { kind: "empty" }
  | { kind: "error" }
  | { kind: "data"; initialHosts: DashboardDeltaData; organizationId: number };

const emptyDeltaData = (rootDomain: string): DashboardDeltaData => ({
  scanId: 0,
  targetRoot: rootDomain,
  previousAssetsCount: 0,
  hosts: [],
  summary: null,
  history: [],
  deltaDetails: [],
});

function createAuthorizationHeaders(token: string): Headers {
  return new Headers({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });
}

class PremiumAccessError extends Error {}

async function fetchScanDetails(
  scanId: number,
  token: string,
): Promise<ScanDetails> {
  const response = await fetch(`${apiUrl}/api/scan?scanId=${String(scanId)}`, {
    method: "GET",
    cache: "force-cache",
    next: { revalidate: 60 },
    headers: createAuthorizationHeaders(token),
  });

  if (response.status === 401 || response.status === 403) {
    throw new PremiumAccessError();
  }
  if (response.status === 404) {
    return { previousAssetsCount: 0, hosts: [], summary: null };
  }
  if (!response.ok) {
    throw new Error(
      `Scan data request failed with status ${String(response.status)}`,
    );
  }

  return parseScanDetails(await response.json());
}

async function fetchDeltaHistory(
  domain: string,
  token: string,
): Promise<DeltaHistoryItem[]> {
  const response = await fetch(
    `${apiUrl}/api/delta/historic?domain=${encodeURIComponent(domain)}`,
    {
      method: "GET",
      cache: "force-cache",
      next: { revalidate: 60 },
      headers: createAuthorizationHeaders(token),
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
      "[DASHBOARD] Invalid historic delta response:",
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
): Promise<DeltaDetailItem[]> {
  const parsedRequest = DeltaDetailsRequestSchema.safeParse({
    currentScanId: scanId,
  });
  if (!parsedRequest.success) {
    console.error(
      "[DASHBOARD] Invalid delta details request:",
      parsedRequest.error.issues,
    );
    throw new Error("The scan ID does not match the delta request contract.");
  }

  const response = await fetch(`${apiUrl}/api/delta`, {
    method: "POST",
    cache: "no-store",
    headers: createAuthorizationHeaders(token),
    body: JSON.stringify(parsedRequest.data),
  });
  if (response.status === 403 || response.status === 404) {
    throw new PremiumAccessError();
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
      "[DASHBOARD] Invalid delta details response:",
      parsed.error.issues,
    );
    throw new Error(
      "The delta details response does not match the expected contract.",
    );
  }
  return parsed.data.data;
}

function scanResultData({
  scanId,
  rootDomain,
  scan,
  history = [],
  deltaDetails = [],
  isPremiumLocked = false,
}: ScanResultOptions): DashboardDeltaData {
  return {
    scanId,
    targetRoot: rootDomain,
    previousAssetsCount: scan.previousAssetsCount,
    hosts: scan.hosts,
    summary: scan.summary,
    ...(scan.pagination ? { pagination: scan.pagination } : {}),
    ...(scan.filters ? { filters: scan.filters } : {}),
    history,
    deltaDetails,
    isPremiumLocked,
  };
}

async function getDeltaDashboardData(
  scanId: number,
  rootDomain: string,
  token: string,
): Promise<DashboardDeltaData> {
  const emptyData = emptyDeltaData(rootDomain);
  if (scanId <= 0 || !token) return emptyData;

  const parsedDomain = OrganizationDomainSchema.safeParse(rootDomain);
  if (!parsedDomain.success) {
    console.error(
      "[DASHBOARD] Invalid domain for delta history:",
      parsedDomain.error.issues,
    );
    return { ...emptyData, isError: true };
  }

  let scan: ScanDetails | undefined;
  let history: DeltaHistoryItem[] = [];
  try {
    scan = await fetchScanDetails(scanId, token);
    history = await fetchDeltaHistory(parsedDomain.data, token);
    const deltaDetails = await fetchDeltaDetails(scanId, token);
    return scanResultData({ scanId, rootDomain, scan, history, deltaDetails });
  } catch (error) {
    if (error instanceof PremiumAccessError) {
      return scan
        ? scanResultData({
            scanId,
            rootDomain,
            scan,
            history,
            isPremiumLocked: true,
          })
        : { ...emptyData, isPremiumLocked: true };
    }

    console.error("[DASHBOARD] Error fetching delta data:", error);
    return { ...emptyData, isError: true };
  }
}

async function getAuditorScans(token?: string): Promise<MyOrganizationScan[]> {
  if (!token) return [];

  try {
    const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
      method: "GET",
      cache: "no-store",
      headers: createAuthorizationHeaders(token),
    });
    if (!response.ok) return [];

    const scans: unknown = await response.json();
    return parseMyOrganizationScans(scans);
  } catch (error) {
    console.error("[DASHBOARD] Error fetching auditor scans:", error);
    return [];
  }
}

async function getMyOrganizations(token?: string): Promise<OrganizationDTO[]> {
  if (!token) throw new Error("Missing auth_token cookie");

  const response = await fetch(`${apiUrl}/api/my-organizations`, {
    method: "GET",
    cache: "force-cache",
    next: { revalidate: 60 },
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Cookie: `auth_token=${token}`,
    },
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(
      `Organizations API failed: ${String(response.status)} - ${responseText}`,
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(responseText);
  } catch (error) {
    console.error("[ORGANIZATIONS] Invalid JSON response:", error);
    throw new Error("Organizations API returned invalid JSON.");
  }

  const parsed = OrganizationListResponseSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[ORGANIZATIONS] Invalid response DTO:", parsed.error.issues);
    throw new Error("Invalid organizations response");
  }
  return parsed.data.data;
}

async function getTenantType(token?: string): Promise<string | undefined> {
  if (!token) return undefined;
  const claims = await verifySessionToken(token);
  return claims?.tenant_type;
}

export async function resolveDashboardPageData(
  params: Promise<{ orgId?: string }>,
): Promise<DashboardPageData> {
  const { orgId } = await params;
  const token = (await cookies()).get("auth_token")?.value;
  const isAuditor = (await getTenantType(token)) === TENANT_TYPES.MSSP_AUDITOR;
  const organizations = await getMyOrganizations(token);
  const auditorScans = await loadAuditorScans(isAuditor, token);

  if (!orgId) {
    redirectToDefaultDashboard(organizations, auditorScans);
    return { kind: "empty" };
  }

  return getOrganizationDashboardData(
    orgId,
    token,
    organizations,
    auditorScans,
    isAuditor,
  );
}

async function loadAuditorScans(
  isAuditor: boolean,
  token?: string,
): Promise<MyOrganizationScan[]> {
  if (!isAuditor) return [];
  return getAuditorScans(token);
}

async function getOrganizationDashboardData(
  orgId: string,
  token: string | undefined,
  organizations: OrganizationDTO[],
  auditorScans: MyOrganizationScan[],
  isAuditor: boolean,
): Promise<DashboardPageData> {
  const { organizationId, currentOrganization, auditorMatch } =
    getDashboardOrganization(orgId, organizations, auditorScans, isAuditor);
  const scanId = currentOrganization?.last_scan_id ?? auditorMatch?.scanId ?? 0;
  const rootDomain =
    currentOrganization?.root_domain ?? auditorMatch?.targetRoot ?? "";
  const initialHosts = await getDeltaDashboardData(
    scanId,
    rootDomain,
    token ?? "",
  );
  return createDashboardPageData(initialHosts, organizationId);
}

function createDashboardPageData(
  initialHosts: DashboardDeltaData,
  organizationId: number,
): DashboardPageData {
  if (initialHosts.isError) return { kind: "error" };
  return { kind: "data", initialHosts, organizationId };
}

function redirectToDefaultDashboard(
  organizations: OrganizationDTO[],
  auditorScans: MyOrganizationScan[],
): void {
  const firstOrganization = organizations[0];
  if (firstOrganization) {
    redirect(`/dashboard/${String(firstOrganization.organization_id)}`);
  }

  const lastAuditorScan = auditorScans[auditorScans.length - 1];
  if (lastAuditorScan) {
    redirect(`/dashboard/${String(lastAuditorScan.organizationId)}`);
  }
}

function getDashboardOrganization(
  orgId: string,
  organizations: OrganizationDTO[],
  auditorScans: MyOrganizationScan[],
  isAuditor: boolean,
) {
  const parsedOrgId = OrganizationIdParamSchema.safeParse(orgId);
  if (!parsedOrgId.success) notFound();
  const organizationId = parsedOrgId.data;
  const currentOrganization = organizations.find(
    (organization) => organization.organization_id === organizationId,
  );
  const auditorMatch =
    isAuditor && !currentOrganization
      ? auditorScans.find((scan) => scan.organizationId === organizationId)
      : undefined;

  if (!currentOrganization && !auditorMatch) notFound();

  return { organizationId, currentOrganization, auditorMatch };
}
