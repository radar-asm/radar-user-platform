import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { LoginUpstreamSuccessSchema, SessionClaimsSchema } from "../lib/auth/contracts";
import { verifySessionToken } from "../lib/auth/session";
import { SignJWT } from "jose";
import {
  MembersResponseSchema,
  InvitationsResponseSchema,
  OrganizationListResponseSchema,
} from "../lib/organizations/contracts";
import { DeltaHistoricResponseSchema, DeltaDetailsResponseSchema } from "../lib/delta/contracts";
import {
  CurrentActiveScanResponseSchema,
  parseScannerHost,
} from "../components/(platform)/dashboard/scannerContracts";

const apiBaseUrl = (process.env.RADAR_API_URL ?? "https://radar-api-test.onrender.com").replace(/\/$/, "");
const ownerEmail = process.env.RADAR_TEST_OWNER_EMAIL;
const ownerPassword = process.env.RADAR_TEST_OWNER_PASSWORD;
const auditorEmail = process.env.RADAR_TEST_AUDITOR_EMAIL;
const auditorPassword = process.env.RADAR_TEST_AUDITOR_PASSWORD;

let owner;
let auditor;
let ownerOrganizations = [];
let latestScanId = null;
let latestTargetRoot = null;
let latestHosts = [];

function requireCredentials() {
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

async function requestJson(path, options = {}) {
  const method = options.method ?? "GET";

  // Only login and read-only Delta computation may use POST in this suite.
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
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return { response, body };
}

async function login(email, password) {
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
    claims: parsedClaims.data,
  };
}

function expectHttpStatus(response, allowed) {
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

  test("frontend session verifier rejects a correctly signed but expired JWT", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expiredToken = await new SignJWT(owner.claims)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(now - 120)
      .setExpirationTime(now - 60)
      .sign(new TextEncoder().encode(process.env.JWT_SECRET));

    expect(await verifySessionToken(expiredToken)).toBeNull();
  });

  test("invalid credentials are rejected without a successful session envelope", async () => {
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

    ownerOrganizations =
      body !== null && typeof body === "object" && Array.isArray(body.data) ? body.data : [];

    const parsed = OrganizationListResponseSchema.safeParse(body);
    expect(parsed.success, "GET /api/my-organizations response must satisfy OrganizationListResponseSchema").toBe(true);
    if (parsed.success) ownerOrganizations = parsed.data.data;
    expect(ownerOrganizations.length).toBeGreaterThan(0);
  });

  test("owner can read member DTOs for each organization", async () => {
    expect(ownerOrganizations.length).toBeGreaterThan(0);
    for (const organization of ownerOrganizations) {
      const { response, body } = await requestJson(
        `/api/org/members?orgId=${organization.organization_id}`,
        { token: owner.token },
      );
      expect(response.status).toBe(200);
      const parsed = MembersResponseSchema.safeParse(body);
      expect(parsed.success, "GET /api/org/members must satisfy MembersResponseSchema").toBe(true);
    }
  });

  test("owner can read invitation DTOs for each organization", async () => {
    expect(ownerOrganizations.length).toBeGreaterThan(0);
    for (const organization of ownerOrganizations) {
      const { response, body } = await requestJson(
        `/api/org/invite/list?orgId=${organization.organization_id}`,
        { token: owner.token },
      );
      expect(response.status).toBe(200);
      const parsed = InvitationsResponseSchema.safeParse(body);
      expect(parsed.success, "GET /api/org/invite/list must satisfy InvitationsResponseSchema").toBe(true);
    }
  });

  test("auditor cannot read the owner's internal organization members", async () => {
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

  test("latest scan hosts satisfy the existing frontend host parser", async () => {
    const { response, body } = await requestJson("/api/scan/last", { token: owner.token });
    expect(response.status).toBe(200);
    expect(body !== null && typeof body === "object").toBe(true);

    const latest = body;
    expect(typeof latest.scanId).toBe("number");
    expect(Array.isArray(latest.hosts)).toBe(true);

    latestScanId =
      Number.isSafeInteger(latest.scanId) && latest.scanId > 0
        ? latest.scanId
        : null;
    latestTargetRoot = ownerOrganizations.find((organization) => organization.root_domain)?.root_domain ?? null;
    expect(latestScanId).not.toBeNull();
    expect(latest.hosts.length).toBeGreaterThan(0);

    const hostParseFailures = [];
    latestHosts = latest.hosts.flatMap((host) => {
      try {
        return [parseScannerHost(host)];
      } catch (error) {
        hostParseFailures.push(error instanceof Error ? error.message : String(error));
        return [];
      }
    });
    expect(hostParseFailures, "Every latest-scan host must satisfy parseScannerHost").toEqual([]);
  });

  test("host parser validates CVE enrichment records when present", () => {
    expect(latestHosts.length).toBeGreaterThan(0);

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

  test("scan detail endpoint returns its success envelope", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for asset integration tests.");
    const { response, body } = await requestJson(`/api/scan?scanId=${latestScanId}`, { token: owner.token });
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ success: true });
  });

  test("IP groups endpoint returns its success envelope", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for asset integration tests.");
    const { response, body } = await requestJson(`/api/scan/ips?scanId=${latestScanId}`, { token: owner.token });
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ success: true });
  });

  test("IP-hosts endpoint returns its success envelope for a discovered IP", async () => {
    if (!latestScanId) throw new Error("A completed scan is required for asset integration tests.");
    const hostWithIp = latestHosts.find((host) => typeof host.ip === "string" && host.ip.length > 0 && host.ip !== "—");
    if (!hostWithIp) throw new Error("The latest scan must contain at least one host with a resolved IP.");

    const { response, body } = await requestJson(
      `/api/scan/ip/hosts?scanId=${latestScanId}&ip=${encodeURIComponent(hostWithIp.ip)}`,
      { token: owner.token },
    );
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ success: true });
  });

  test("host detail endpoint returns its success envelope for a discovered target", async () => {
    const host = latestHosts[0];
    if (!host) throw new Error("A completed scan with hosts is required for host detail integration tests.");

    const { response, body } = await requestJson(
      "/api/scan/host?scanId=" + String(host.id),
      { token: owner.token },
    );
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ success: true });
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
