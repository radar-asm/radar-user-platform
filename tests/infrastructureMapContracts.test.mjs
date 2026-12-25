import { describe, expect, test } from "bun:test";
import { createInfrastructureMapSearchParams } from "../components/(platform)/dashboard/infrastructure-map/infrastructure-map-api";
import { InfrastructureMapResponseSchema } from "../components/(platform)/dashboard/infrastructure-map/infrastructure-map-contracts";
import { normalizeWorldMapCountryName } from "../components/(platform)/dashboard/infrastructure-map/infrastructure-map-formatters";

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
};

describe("infrastructure map API contract", () => {
  test("normalizes country names used by the world map dataset", () => {
    expect(normalizeWorldMapCountryName("United States")).toBe(
      "united states of america",
    );
    expect(normalizeWorldMapCountryName("Argentina")).toBe("argentina");
  });

  test("accepts the aggregate response without an IP inventory", () => {
    const parsed = InfrastructureMapResponseSchema.safeParse(emptyResponse);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).not.toHaveProperty("ipInventory");
      expect(parsed.data.summary.totalIPs).toBe(0);
    }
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

  test("builds proxy query with organization and active filters only", () => {
    const params = createInfrastructureMapSearchParams({
      organizationId: 3,
      filters: { country: "Argentina", asn: "AS16509", server: "" },
      key: "test",
    });
    expect(params.toString()).toBe(
      "orgId=3&country=Argentina&asn=AS16509",
    );
  });
});
