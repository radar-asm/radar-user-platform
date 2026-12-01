import { describe, expect, test } from "bun:test";
import {
  CveInventoryQuerySchema,
  CveInventoryResponseSchema,
} from "../lib/organizations/cve-inventory-contracts";

const response = {
  success: true,
  organizationId: 42,
  summary: {
    totalUniqueCves: 1,
    bySeverity: {
      CRITICAL: 1,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      UNKNOWN: 0,
    },
    topTechnologies: [
      {
        technology: "Apache/2.4.6",
        cveCount: 1,
        affectedSubdomainsCount: 1,
      },
    ],
  },
  data: [
    {
      cveId: "CVE-2026-59797",
      severity: "CRITICAL",
      score: 9.8,
      description: "Improper privilege management in Apache HTTP Server.",
      affectedSubdomainsCount: 1,
      sampleHosts: ["app.example.com"],
      detectedTechnologies: ["Apache/2.4.6"],
      firstSeenAt: "2026-11-27T10:00:00.000Z",
      lastSeenAt: "2026-11-27T10:00:00.000Z",
      affectedTargets: [
        {
          targetId: 101,
          scanId: 202,
          host: "app.example.com",
          ip: "192.0.2.10",
          statusCode: 200,
          webserver: "Apache/2.4.6",
          analysisConfidence: "high",
          ports: [{ port: 443, service: "https", version: null }],
          securityGaps: ["HSTS"],
          detectedAt: "2026-11-27T10:00:00.000Z",
        },
      ],
    },
  ],
  pagination: {
    page: 1,
    pageSize: 20,
    totalItems: 1,
    totalPages: 1,
  },
};

describe("CVE inventory response contract", () => {
  test("accepts the backend inventory envelope and affected target details", () => {
    const parsed = CveInventoryResponseSchema.parse(response);

    expect(parsed.organizationId).toBe(42);
    expect(parsed.summary.totalUniqueCves).toBe(1);
    expect(parsed.summary.bySeverity.CRITICAL).toBe(1);
    expect(parsed.data[0].affectedTargets[0].ports[0].port).toBe(443);
    expect(parsed.pagination.totalItems).toBe(1);
  });

  test("rejects malformed severity totals, target details and pagination", () => {
    expect(
      CveInventoryResponseSchema.safeParse({
        ...response,
        summary: {
          ...response.summary,
          bySeverity: { ...response.summary.bySeverity, CRITICAL: -1 },
        },
      }).success,
    ).toBe(false);

    expect(
      CveInventoryResponseSchema.safeParse({
        ...response,
        data: [
          {
            ...response.data[0],
            affectedTargets: [
              {
                ...response.data[0].affectedTargets[0],
                ports: [{ port: 65536, service: "https", version: null }],
              },
            ],
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      CveInventoryResponseSchema.safeParse({
        ...response,
        pagination: { ...response.pagination, page: 0 },
      }).success,
    ).toBe(false);
  });
});

describe("CVE inventory query contract", () => {
  test("defaults page and page size while validating optional filters", () => {
    expect(CveInventoryQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 20,
    });

    expect(
      CveInventoryQuerySchema.parse({
        page: "2",
        pageSize: "50",
        search: " Apache ",
        severity: "HIGH",
        technology: "nginx",
      }),
    ).toEqual({
      page: 2,
      pageSize: 50,
      search: "Apache",
      severity: "HIGH",
      technology: "nginx",
    });
  });

  test("rejects excessive page sizes and unsupported severities", () => {
    expect(CveInventoryQuerySchema.safeParse({ pageSize: "101" }).success).toBe(
      false,
    );
    expect(
      CveInventoryQuerySchema.safeParse({ severity: "SEVERE" }).success,
    ).toBe(false);
    expect(CveInventoryQuerySchema.safeParse({ page: "0" }).success).toBe(
      false,
    );
  });
});
