import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  LoginUpstreamSuccessSchema,
  SessionClaimsSchema,
} from "../lib/auth/contracts";
import { verifySessionToken } from "../lib/auth/session";
import {
  MembersResponseSchema,
  InvitationsResponseSchema,
  OrganizationListResponseSchema,
} from "../lib/organizations/contracts";
import {
  DeltaHistoricResponseSchema,
  DeltaDetailsResponseSchema,
} from "../lib/delta/contracts";
import {
  CurrentActiveScanResponseSchema,
  parseScannerHost,
} from "../components/(platform)/dashboard/scannerContracts";

type AuthenticatedUser = {
  email: string;
  token: string;
  tenantType: "company_internal" | "mssp_auditor";
};

type JsonResponse = {
  response: Response;
  body: unknown;
};

const apiBaseUrl = (process.env.RADAR_API_URL ?? "https://radar-api-test.onrender.com").replace(/\/$/, "");
const ownerEmail = process.env.RADAR_TEST_OWNER_EMAIL;
const ownerPassword = process.env.RADAR_TEST_OWNER_PASSWORD;
const auditorEmail = process.env.RADAR_TEST_AUDITOR_EMAIL;
const auditorPassword = process.env.RADAR_TEST_AUDITOR_PASSWORD;

let owner: AuthenticatedUser;
let auditor: AuthenticatedUser;
let ownerOrganizations: Array<{
  organization_id: number;
  root_domain: string;
  granted_role: string;
  last_scan_id: number | null;
}>;
let latestScanId: number | null = null;
let latestTargetRoot: string | null = null;
let latestHosts: Array<ReturnType<typeof parseScannerHost>> = [];

function requireCredentials(): void {
  const missing = [
    ["RADAR_TEST_OWNER_EMAIL", ownerEmail],
    ["RADAR_TEST_OWNER_PASSWORD", ownerPassword],
    ["RADAR_TEST_AUDITOR_EMAIL", auditorEmail],
    ["RADAR_TEST_AUDITOR_PASSWORD", auditorPassword],
    ["JWT_SECRET", process.env.JWT_SECRET],
  ].filter(([, value]) => !value).map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing integration environment variables: ${missing.join(", ")}`);
  }
}

async function requestJson(
  path: string,
  options: {
    token?: string;
    method?: "GET" | "POST";
    body?: unknown;
  } = {},
): Promise<JsonResponse> {
  const method = options.method ?? "GET";

  // This suite intentionally exposes only read-only GETs and the non-mutating Delta query.
  // There is no generic POST support for scanner routes.
  if (method === "POST" && path !== "/api/user/login" && path !== "/api/delta") {
    throw new Error(`POST is not allowed by the integration harness: ${path}`);
  }
  if (path === "/api/scan" && method === "POST") {
    throw new Error("Scanner execution is explicitly excluded from this suite.");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return { response, body };
}

async function login(email: string, password: string): Promise<AuthenticatedUser> {
  const { response, body } = await requestJson("/api/user/login", {
    method: "POST",
    body: { email, password },
  });

  expect(response.status).toBe(200);
  const parsed = LoginUpstreamSuccessSchema.safeParse(body);
  expect(parsed.success, "Backend login response must satisfy LoginUpstreamSuccessSchema").toBe(true);
  if (!parsed.success) throw new Error(parsed.error.message);

  const claims = await verifySessionToken(parsed.data.token);
  expect(claims, "Login JWT must verify with the frontend session verifier").not.toBeNull();
  const parsedClaims = SessionClaimsSchema.safeParse(claims);
  expect(parsedClaims.success, "Verified JWT claims must satisfy SessionClaimsSchema").toBe(true);
  if (!parsedClaims.success) throw new Error(parsedClaims.error.message);

  expect(parsedClaims.data.email).toBe(parsed.data.user.email);
  expect(parsedClaims.data.role).toBe(parsed.data.user.role);
  expect(parsedClaims.data.tenant_type).toBe(parsed.data.user.tenant_type);

  return {
    email: parsed.data.user.email,
    token: parsed.data.token,
    tenantType: parsed.data.user.tenant_type,
  };
}

function expectHttpStatus(response: Response, allowed: number[]): void {
  expect(allowed).toContain(response.status);
}

beforeAll(async () => {
  requireCredentials();
  if (!ownerEmail || !ownerPassword || !auditorEmail || !auditorPassword) {
    throw new Error("Integration credentials are incomplete.");
  }

  owner = await login(ownerEmail, ownerPassword);
  auditor = await login(auditorEmail, auditorPassword);

  expect(owner.tenantType).toBe("company_internal");
  expect(auditor.tenantType).toBe("mssp_auditor");
}, 30_000);

afterAll(() => {
  // Tokens are held only in memory and are never written to test output or artifacts.
});

describe("Backend contract integration — authentication", () => {
  test("owner and auditor login responses and JWT claims satisfy frontend contracts", () => {
    expect(owner.email).toBe(ownerEmail);
    expect(auditor.email).toBe(auditorEmail);
  });

  test("invalid credentials are rejected without a successful session envelope", async () => {
    if (!ownerEmail) throw new Error("Owner email is required.");
    const { response, body } = await requestJson("/api/user/login", {
      method: "POST",
      body: { email: ownerEmail, password: "intentionally-invalid-password" },
    });

    expect(response.ok).toBe(false);
    expectHttpStatus(response, [400, 401, 403]);
    expect(LoginUpstreamSuccessSchema.safeParse(body).success).toBe(false);
  });
});

describe("Backend contract integration — organizations and roles", () => {
  test("owner organization list satisfies OrganizationListResponseSchema", async () => {
    const { response, body } = await requestJson("/api/my-organizations", { token: owner.token });
    expect(response.status).toBe(200);

    const parsed = OrganizationListResponseSchema.safeParse(body);
    expect(parsed.success, "GET /api/my-organizations response must satisfy OrganizationListResponseSchema").toBe(true);
    if (!parsed.success) throw new Error(parsed.error.message);

    ownerOrganizations = parsed.data.data;
    expect(ownerOrganizations.length).toBeGreaterThan(0);
  });

  test("owner can read members and invitations for each organization", async () => {
    expect(ownerOrganizations.length).toBeGreaterThan(0);

    for (const organization of ownerOrganizations) {
      const [members, invitations] = await Promise.all([
        requestJson(`/api/org/members?orgId=${organization.organization_id}`, { token: owner.token }),
        requestJson(`/api/org/invite/list?orgId=${organization.organization_id}`, { token: owner.token }),
      ]);

      expect(members.response.status).toBe(200);
      const parsedMembers = MembersResponseSchema.safeParse(members.body);
      expect(parsedMembers.success, "GET /api/org/members must satisfy MembersResponseSchema").toBe(true);
      if (!parsedMembers.success) throw new Error(parsedMembers.error.message);

      expect(invitations.response.status).toBe(200);
      const parsedInvitations = InvitationsResponseSchema.safeParse(invitations.body);
      expect(parsedInvitations.success, "GET /api/org/invite/list must satisfy InvitationsResponseSchema").toBe(true);
      if (!parsedInvitations.success) throw new Error(parsedInvitations.error.message);
    }
  });

  test("auditor cannot read an organization outside its membership", async () => {
    const organization = ownerOrganizations[0];
    if (!organization) throw new Error("Owner account must have at least one organization.");

    const { response } = await requestJson(
      `/api/org/members?orgId=${organization.organization_id}`,
      { token: auditor.token },
    );

    expectHttpStatus(response, [401, 403, 404]);
  });
});

describe("Backend contract integration — scanner read paths and assets", () => {
  test("current-active response satisfies CurrentActiveScanResponseSchema", async () => {
    const { response, body } = await requestJson("/api/scan/current-active", { token: owner.token });
    expect(response.status).toBe(200);

    const parsed = CurrentActiveScanResponseSchema.safeParse(body);
    expect(parsed.success, "GET /api/scan/current-active must satisfy CurrentActiveScanResponseSchema").toBe(true);
    if (!parsed.success) throw new Error(parsed.error.message);
  });

  test("latest scan payload satisfies InitialHostsSchema and yields asset identifiers", async () => {
    const { response, body } = await requestJson("/api/scan/last", { token: owner.token });
    expect(response.status).toBe(200);

    expect(body !== null && typeof body === "object").toBe(true);
    const latest = body as { scanId?: unknown; hosts?: unknown };
    expect(typeof latest.scanId).toBe("number");
    expect(Array.isArray(latest.hosts)).toBe(true);

    latestScanId =
      typeof latest.scanId === "number" && Number.isSafeInteger(latest.scanId) && latest.scanId > 0
        ? latest.scanId
        : null;
    latestTargetRoot = ownerOrganizations.find((organization) => organization.root_domain)?.root_domain ?? null;
    expect(latestScanId).not.toBeNull();
    expect((latest.hosts as unknown[]).length).toBeGreaterThan(0);

    latestHosts = (latest.hosts as unknown[]).map((host) => parseScannerHost(host));
  });

  test("host parser validates CVE enrichment records when present", async () => {
    if (latestHosts.length === 0) throw new Error("A completed scan with hosts is required for CVE contract checks.");

    for (const host of latestHosts) {
      expect(Array.isArray(host.vulnerabilities)).toBe(true);
      for (const vulnerability of host.vulnerabilities) {
        expect(typeof vulnerability.cve_id).toBe("string");
        expect(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]).toContain(vulnerability.severity);
        expect(vulnerability.score === null || typeof vulnerability.score === "number").toBe(true);
        expect(typeof vulnerability.description).toBe("string");
      }
    }
  });

  test("scan detail, IP groups and IP-host endpoints return successful asset envelopes", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for asset integration tests.");

    const [scan, ipGroups, hostDetail] = await Promise.all([
      requestJson(`/api/scan?scanId=${latestScanId}`, { token: owner.token }),
      requestJson(`/api/scan/ips?scanId=${latestScanId}`, { token: owner.token }),
      requestJson("/api/scan/host?scanId=" + String(latestHosts[0]?.id), { token: owner.token }),
    ]);

    for (const result of [scan, ipGroups, hostDetail]) {
      expect(result.response.status).toBe(200);
      expect(result.body).toMatchObject({ success: true });
    }

    const firstHost = latestHosts[0];
    expect(firstHost).toBeDefined();
    if (firstHost && typeof firstHost.ip === "string" && firstHost.ip.length > 0 && firstHost.ip !== "—") {
      const ipHosts = await requestJson(
        "/api/scan/ip/hosts?scanId=" + latestScanId + "&ip=" + encodeURIComponent(firstHost.ip),
        { token: owner.token },
      );
      expect(ipHosts.response.status).toBe(200);
      expect(ipHosts.body).toMatchObject({ success: true });
    }
  });

  test("report endpoint returns a PDF for an accessible completed scan", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for report integration tests.");

    const response = await fetch(`${apiBaseUrl}/api/scan/report?scanId=${latestScanId}`, {
      headers: { Authorization: `Bearer ${owner.token}` },
      cache: "no-store",
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/pdf");
    const bytes = await response.arrayBuffer();
    expect(bytes.byteLength).toBeGreaterThan(0);
  });
});

describe("Backend contract integration — Delta", () => {
  test("historic Delta response satisfies DeltaHistoricResponseSchema", async () => {
    const domain = ownerOrganizations.find((organization) => organization.root_domain)?.root_domain
      ?? latestTargetRoot;
    if (!domain) throw new Error("A domain is required for historic Delta integration tests.");

    const { response, body } = await requestJson(
      `/api/delta/historic?domain=${encodeURIComponent(domain)}`,
      { token: owner.token },
    );
    expect(response.status).toBe(200);

    const parsed = DeltaHistoricResponseSchema.safeParse(body);
    expect(parsed.success, "GET /api/delta/historic must satisfy DeltaHistoricResponseSchema").toBe(true);
    if (!parsed.success) throw new Error(parsed.error.message);
  });

  test("custom Delta response satisfies DeltaDetailsResponseSchema", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for Delta integration tests.");

    const { response, body } = await requestJson("/api/delta", {
      method: "POST",
      token: owner.token,
      body: { currentScanId: latestScanId },
    });
    expect(response.status).toBe(200);

    const parsed = DeltaDetailsResponseSchema.safeParse(body);
    expect(parsed.success, "POST /api/delta response must satisfy DeltaDetailsResponseSchema").toBe(true);
    if (!parsed.success) throw new Error(parsed.error.message);
  });
});

describe("Backend contract integration — authorization and tenant isolation", () => {
  test("protected scanner and organization reads reject missing and invalid bearer tokens", async () => {
    const missing = await requestJson("/api/scan/current-active");
    const invalid = await requestJson("/api/scan/current-active", { token: "invalid.jwt.token" });
    const missingOrg = await requestJson("/api/my-organizations");
    const invalidOrg = await requestJson("/api/my-organizations", { token: "invalid.jwt.token" });

    for (const response of [missing.response, invalid.response, missingOrg.response, invalidOrg.response]) {
      expect(response.status).toBe(401);
    }
  });

  test("auditor cannot retrieve an owner tenant scan by identifier", async () => {
    if (!latestScanId) throw new Error("A completed owner scan is required for isolation tests.");

    const { response } = await requestJson(`/api/scan?scanId=${latestScanId}`, {
      token: auditor.token,
    });

    expectHttpStatus(response, [403, 404]);
  });
});
