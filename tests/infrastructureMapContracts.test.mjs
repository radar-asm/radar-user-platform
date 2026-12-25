import { describe, expect, test } from "bun:test";
import { createInfrastructureMapSearchParams } from "../components/(platform)/dashboard/infrastructure-map-api";
import { InfrastructureMapResponseSchema } from "../components/(platform)/dashboard/infrastructure-map-contracts";
import { normalizeWorldMapCountryName } from "../components/(platform)/dashboard/infrastructure-map-formatters";

const emptyResponse = {
  success: true,
  organizationId: 3,
  scanId: 7,
  generatedAt: "2026-12-24T12:00:00.000Z",
  summary: {
    totalHosts: 0,
    totalIPs: 0,
    totalCountries: 0,
    totalRegions: 0,
    totalASNs: 0,
    totalProviders: 0,
    totalServers: 0,
    enrichedIPs: 0,
    nonCloudIPs: 0,
    cloudIPs: 0,
    hostingIPs: 0,
    proxyIPs: 0,
    directIPs: 0,
    unknownClassificationIPs: 0,
  },
  countries: [],
  regions: [],
  asns: [],
  servers: [],
  providers: [],
  ipInventory: {
    items: [],
    pagination: {
      page: 1,
      pageSize: 50,
      totalItems: 0,
      totalPages: 0,
      hasNext: false,
      hasPrevious: false,
    },
  },
};

describe("infrastructure map API contract", () => {
  test("normalizes country names used by the world map dataset", () => {
    expect(normalizeWorldMapCountryName("United States")).toBe(
      "united states of america",
    );
    expect(normalizeWorldMapCountryName("Argentina")).toBe("argentina");
  });

  test("accepts a complete empty inventory response", () => {
    expect(
      InfrastructureMapResponseSchema.safeParse(emptyResponse).success,
    ).toBe(true);
  });

  test("accepts regional breakdowns with ASN ownership for map tooltips", () => {
    const response = {
      ...emptyResponse,
      regions: [
        {
          country: "Canada",
          region: "Quebec",
          totalIPs: 2,
          totalHosts: 3,
          asns: [
            {
              asn: "AS64500",
              asnOwner: "Example Network",
              asname: "EXAMPLE",
              totalIPs: 2,
            },
          ],
        },
      ],
    };
    expect(InfrastructureMapResponseSchema.safeParse(response).success).toBe(
      true,
    );
  });

  test("preserves unknown infrastructure classifications as null", () => {
    const response = {
      ...emptyResponse,
      ipInventory: {
        ...emptyResponse.ipInventory,
        items: [
          {
            ip: "192.0.2.1",
            asn: null,
            asnOwner: null,
            asname: null,
            org: null,
            reverse: null,
            country: null,
            region: null,
            hosting: null,
            isCloud: null,
            isProxy: null,
            isEnriched: false,
            enrichedAt: null,
            hostsTotal: 1,
            servers: [],
          },
        ],
      },
    };
    expect(InfrastructureMapResponseSchema.safeParse(response).success).toBe(
      true,
    );
  });

  test("rejects malformed IP enrichment values", () => {
    const response = {
      ...emptyResponse,
      ipInventory: {
        ...emptyResponse.ipInventory,
        items: [
          {
            ip: "192.0.2.1",
            asn: null,
            asnOwner: null,
            asname: null,
            org: null,
            reverse: null,
            country: null,
            region: null,
            hosting: null,
            isCloud: "unknown",
            isProxy: null,
            isEnriched: false,
            enrichedAt: null,
            hostsTotal: 1,
            servers: [],
          },
        ],
      },
    };
    expect(InfrastructureMapResponseSchema.safeParse(response).success).toBe(
      false,
    );
  });

  test("builds the proxy query with organization and only active filters", () => {
    const params = createInfrastructureMapSearchParams({
      organizationId: 3,
      page: 2,
      pageSize: 50,
      filters: { country: "Argentina", asn: "AS16509", server: "" },
      key: "test",
    });
    expect(params.toString()).toBe(
      "orgId=3&page=2&pageSize=50&country=Argentina&asn=AS16509",
    );
  });
});
