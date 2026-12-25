import { describe, expect, test } from "bun:test";
import {
  CurrentActiveScanResponseSchema,
  InitialHostsSchema,
  LatestScanResponseSchema,
  StartScanResponseSchema,
  parseScanResponse,
  parseScanIpGroupsResponse,
  parseScannerHost,
  parseScannerSseMessage,
} from "../components/(platform)/dashboard/scannerContracts";

const summary = {
  globalRiskScore: "HIGH",
  totalAssets: 12,
  criticalHosts: 2,
  totalVulnerabilities: 4,
  verifiedServers: 7,
};

const host = {
  id: 11,
  scanId: 7,
  target: "api.example.com",
  status: "success",
  ip: "203.0.113.10",
  priority: 45,
  http_intel: {
    protocol: 2,
    status: 200,
    security: {
      hsts: true,
      csp: false,
      xfo: true,
      nosniff: true,
    },
    server: "nginx",
    poweredBy: null,
    cookies: null,
    attempts: [],
  },
};

const pagination = {
  page: 1,
  limit: 25,
  total: 1,
  totalPages: 1,
  hasNext: false,
  hasPrevious: false,
};

const filters = {
  httpStatus: [200],
  Ports: [443],
  ASN: ["AS64500"],
  webTechStack: ["nginx"],
};

describe("scanner host parsing", () => {
  test("normalizes target identity and preserves valid scanner data", () => {
    const parsed = parseScannerHost({ ...host, backendMetadata: "kept" });

    expect(parsed.host).toBe("api.example.com");
    expect(parsed.id).toBe(11);
    expect(parsed.scanId).toBe(7);
    expect(parsed.ip).toBe("203.0.113.10");
    expect(parsed.priority).toBe(45);
    expect(parsed.http_intel).toMatchObject({
      status: 200,
      security: { hsts: true, csp: false, xfo: true, nosniff: true },
      server: "nginx",
    });
    expect(parsed.backendMetadata).toBe("kept");
  });

  test("applies documented defaults to optional host fields", () => {
    const parsed = parseScannerHost({
      id: 12,
      scanId: 7,
      host: "no-response.example.com",
    });

    expect(parsed.status).toBe("process");
    expect(parsed.ip).toBe("—");
    expect(parsed.priority).toBe(0);
    expect(parsed.open_ports).toEqual([]);
    expect(parsed.http_intel).toEqual([]);
    expect(parsed.vulnerabilities).toEqual([]);
  });

  test("rejects host events without a numeric positive identity", () => {
    expect(() => parseScannerHost({ ...host, id: "11" })).toThrow();
    expect(() => parseScannerHost({ ...host, scanId: 0 })).toThrow();
    expect(() => parseScannerHost({ id: 11, scanId: 7 })).toThrow();
    expect(() => parseScannerHost(null)).toThrow();
  });
});

describe("initial workspace contract", () => {
  test("normalizes hosts and retains additional history metadata", () => {
    const parsed = InitialHostsSchema.parse({
      scanId: 7,
      targetRoot: "example.com",
      previousAssetsCount: 3,
      hosts: [host],
      summary,
      history: [{ scanId: 6, totalHosts: 9 }],
    });

    expect(parsed.hosts[0].host).toBe("api.example.com");
    expect(parsed.summary).toEqual(summary);
    expect(parsed.history).toEqual([{ scanId: 6, totalHosts: 9 }]);
  });

  test("rejects invalid scan identifiers and malformed nested hosts", () => {
    expect(() =>
      InitialHostsSchema.parse({
        scanId: -1,
        targetRoot: "example.com",
        previousAssetsCount: 0,
        hosts: [],
      }),
    ).toThrow();

    expect(() =>
      InitialHostsSchema.parse({
        scanId: 7,
        targetRoot: "example.com",
        previousAssetsCount: 0,
        hosts: [{ id: 1, scanId: 7 }],
      }),
    ).toThrow();
  });
});

describe("latest scan response contract", () => {
  test("validates the report and retains additive backend fields", () => {
    const parsed = LatestScanResponseSchema.parse({
      scanId: 7,
      createdAt: "2026-11-26T12:00:00.000Z",
      totalHosts: 1,
      previousAssetsCount: 0,
      summary,
      filters,
      pagination,
      hosts: [host],
      reportVersion: "v2",
    });

    expect(parsed.reportVersion).toBe("v2");
    expect(parsed.hosts[0].host).toBe("api.example.com");
  });
});

describe("scan response parsing", () => {
  test("normalizes the paginated scan response from either supported envelope", () => {
    const scanResponse = {
      scanId: 7,
      createdAt: "2026-11-26T12:00:00.000Z",
      totalHosts: 1,
      summary,
      filters,
      pagination,
      hosts: [host],
    };

    expect(
      parseScanResponse({ success: true, data: scanResponse }),
    ).toMatchObject({
      scanId: 7,
      hosts: [{ host: "api.example.com" }],
      pagination,
      filters,
    });
    expect(parseScanResponse(scanResponse)).toMatchObject({
      scanId: 7,
      hosts: [{ host: "api.example.com" }],
      pagination,
    });
    expect(parseScanResponse([host])).toMatchObject({
      previousAssetsCount: 0,
      hosts: [{ host: "api.example.com" }],
      summary: null,
    });
  });

  test("rejects malformed scan response data", () => {
    expect(() =>
      parseScanResponse({ success: true, data: { hosts: [host] } }),
    ).toThrow("The scan response does not match the expected contract.");
  });
});

describe("current active scan response contract", () => {
  const response = {
    success: true,
    data: {
      id: 21,
      tenant_id: 3,
      organization_id: 9,
      status: "running",
      created_at: "2026-11-26T12:00:00.000Z",
      target_root: "example.com",
      scanId: 21,
      createdAt: "2026-11-26T12:00:00.000Z",
      totalHosts: 1,
      summary: null,
      filters,
      pagination,
      hosts: [host],
    },
  };

  test("accepts the backend envelope and normalizes its hosts", () => {
    const parsed = CurrentActiveScanResponseSchema.parse(response);

    expect(parsed.data?.organization_id).toBe(9);
    expect(parsed.data?.hosts[0].host).toBe("api.example.com");
    expect(parsed.data?.pagination).toEqual(pagination);
  });

  test("accepts an explicit no-active-scan response", () => {
    expect(
      CurrentActiveScanResponseSchema.parse({ success: true, data: null }),
    ).toEqual({
      success: true,
      data: null,
    });
  });

  test("rejects a completed scan from the running-only endpoint", () => {
    expect(() =>
      CurrentActiveScanResponseSchema.parse({
        ...response,
        data: { ...response.data, status: "completed" },
      }),
    ).toThrow();
  });
});

describe("SSE message parser", () => {
  test("recognizes the connection handshake separately from scanner events", () => {
    expect(parseScannerSseMessage('{"status":"connected"}')).toEqual({
      kind: "connected",
    });
  });

  test("parses a scanner event envelope without stripping extra backend fields", () => {
    const parsed = parseScannerSseMessage(
      JSON.stringify({
        event: "host:updated",
        status: "success",
        tenantId: 3,
        payload: { scanId: 7, host: "api.example.com" },
        workerTrace: "phase-2",
      }),
    );

    expect(parsed.kind).toBe("event");
    expect(parsed.event.workerTrace).toBe("phase-2");
    expect(parsed.event.payload.scanId).toBe(7);
  });

  test("rejects malformed JSON and event envelopes outside the contract", () => {
    expect(() => parseScannerSseMessage("{invalid")).toThrow();
    expect(() =>
      parseScannerSseMessage(
        JSON.stringify({
          event: "scan:finished",
          status: "unknown",
          payload: {},
        }),
      ),
    ).toThrow();
  });
});

describe("start scan response contract", () => {
  test("accepts the backend response field names", () => {
    const parsed = StartScanResponseSchema.parse({
      status: "processing",
      target: "example.com",
      scanId: 22,
      organizationId: 9,
      scanStatus: "running",
      createdAt: "2026-11-26T12:30:00.000Z",
    });

    expect(parsed.target).toBe("example.com");
    expect(parsed.scanStatus).toBe("running");
  });

  test("rejects frontend aliases in place of backend fields", () => {
    expect(() =>
      StartScanResponseSchema.parse({
        status: "processing",
        targetRoot: "example.com",
        scanId: 22,
        organizationId: 9,
        status: "running",
        createdAt: "2026-11-26T12:30:00.000Z",
      }),
    ).toThrow();
  });
});


describe("Flat View IP groups contract", () => {
  test("parses paginated IP roots from the authenticated API envelope", () => {
    const parsed = parseScanIpGroupsResponse({
      success: true,
      data: {
        scanId: 7,
        ips: [
          { ip: "192.0.2.10", subdomainCount: 12, asn: "AS64500" },
          { ip: "192.0.2.2", subdomainCount: 4, asn: null },
        ],
        pagination: {
          page: 1,
          limit: 50,
          total: 2,
          totalPages: 1,
          hasNext: false,
          hasPrevious: false,
        },
      },
    });

    expect(parsed.scanId).toBe(7);
    expect(parsed.ips).toEqual([
      { ip: "192.0.2.10", subdomainCount: 12, asn: "AS64500" },
      { ip: "192.0.2.2", subdomainCount: 4, asn: null },
    ]);
    expect(parsed.pagination.total).toBe(2);
  });

  test("rejects IP roots with invalid counts or malformed pagination", () => {
    expect(() =>
      parseScanIpGroupsResponse({
        success: true,
        data: {
          scanId: 7,
          ips: [{ ip: "192.0.2.10", subdomainCount: -1, asn: null }],
          pagination: {
            page: 1,
            limit: 50,
            total: 1,
            totalPages: 1,
            hasNext: false,
            hasPrevious: false,
          },
        },
      }),
    ).toThrow();
  });
});
