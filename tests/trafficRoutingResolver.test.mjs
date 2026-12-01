import { describe, expect, test } from "bun:test";
import resolveTrafficRouting from "../helpers/traficcRoutingResolver";

const baseInfrastructure = {
  asn: null,
  asnOwner: null,
  org: "Example Corp",
  country: null,
  asname: null,
  region: null,
  hosting: false,
  isCloud: false,
  isProxy: false,
  reverse: null,
  lastUpdated: null,
  scope: null,
};

describe("traffic routing analysis", () => {
  test("reports unknown infrastructure when no data is available", () => {
    expect(resolveTrafficRouting()).toMatchObject({
      trafficProxy: { label: "Direct Routing", isProxied: false },
      infraType: { label: "Unknown Infrastructure", isCloud: false },
    });
  });

  test("recognizes CDN vendors in infrastructure metadata", () => {
    const result = resolveTrafficRouting({
      ...baseInfrastructure,
      asnOwner: "Cloudflare, Inc.",
    });

    expect(result.trafficProxy.isProxied).toBe(true);
    expect(result.infraType.label).toBe("Cloud CDN (Example Corp)");
  });

  test("recognizes a proxy flag as a cloud edge", () => {
    const result = resolveTrafficRouting({
      ...baseInfrastructure,
      isProxy: true,
    });

    expect(result.trafficProxy.isProxied).toBe(true);
    expect(result.infraType.isCloud).toBe(true);
  });

  test("classifies a non-hosted CDN flag as on-premise WAF", () => {
    const result = resolveTrafficRouting(baseInfrastructure, 1);

    expect(result.trafficProxy.label).toBe("🛡️ On-Premise WAF / Appliance");
    expect(result.infraType).toMatchObject({
      label: "On-Premise (Example Corp)",
      isCloud: false,
    });
  });

  test("classifies hosted infrastructure without a CDN as cloud", () => {
    const result = resolveTrafficRouting({
      ...baseInfrastructure,
      hosting: true,
    });

    expect(result.trafficProxy.isProxied).toBe(false);
    expect(result.infraType).toMatchObject({
      label: "Example Corp",
      isCloud: true,
    });
  });

  test("classifies non-hosted infrastructure without a CDN as on-premise", () => {
    const result = resolveTrafficRouting(baseInfrastructure);

    expect(result.trafficProxy.isProxied).toBe(false);
    expect(result.infraType).toMatchObject({
      label: "On-Premise (Example Corp)",
      isCloud: false,
    });
  });

  test("falls back to the next non-empty provider name", () => {
    const result = resolveTrafficRouting({
      ...baseInfrastructure,
      org: "",
      asnOwner: "Example ASN",
    });

    expect(result.infraType.label).toBe("On-Premise (Example ASN)");
  });
});
