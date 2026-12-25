import { describe, expect, test } from "bun:test";
import { createActionableFindingsSearchParams } from "../components/(platform)/dashboard/actionable-finding/actionable-findings-api";
import { ActionableFindingsResponseSchema } from "../components/(platform)/dashboard/actionable-finding/actionableFindingsContracts";

const response = {
  success: true,
  organizationId: 5,
  scanId: 8,
  summary: {
    exposedSubdomainsTotal: 61,
    exposedServicesTotal: 6,
    uniqueCvesTotal: 195,
    totalIps: 255,
    relevantChangesTotal: 7,
  },
  exposedPorts: [],
  exposedPortsPagination: {
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  },
  cves: [],
  changes: [],
  changesPagination: {
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  },
};

describe("actionable findings API contract", () => {
  test("accepts findings without IP distribution while preserving summaries and paginated collections", () => {
    const parsed = ActionableFindingsResponseSchema.safeParse(response);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.summary.totalIps).toBe(255);
      expect(parsed.data.exposedPortsPagination.page).toBe(1);
      expect(parsed.data.changesPagination.page).toBe(1);
      expect(parsed.data).not.toHaveProperty("ipDistribution");
      expect(parsed.data).not.toHaveProperty("ipDistributionPagination");
    }
  });

  test("sends pagination only for exposed ports and relevant changes", () => {
    const params = createActionableFindingsSearchParams({
      organizationId: 5,
      pages: { ports: 2, changes: 3 },
    });
    expect(params.toString()).toBe(
      "orgId=5&portsPage=2&changesPage=3&pageSize=10",
    );
    expect(params.has("ipsPage")).toBe(false);
  });
});
