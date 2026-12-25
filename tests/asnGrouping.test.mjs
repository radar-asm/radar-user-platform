import { describe, expect, test } from "bun:test";
import { groupIpGroupsByAsn } from "../components/(platform)/dashboard/data-table/ip-grouped-data-api";

describe("Flat View ASN grouping", () => {
  test("groups IPs under one ASN while preserving first-seen ASN and IP order", () => {
    const grouped = groupIpGroupsByAsn([
      { ip: "192.0.2.10", asn: "AS64500", subdomainCount: 12 },
      { ip: "198.51.100.8", asn: "AS64501", subdomainCount: 3 },
      { ip: "192.0.2.11", asn: "AS64500", subdomainCount: 4 },
    ]);

    expect(grouped).toEqual([
      {
        asn: "AS64500",
        ips: [
          { ip: "192.0.2.10", asn: "AS64500", subdomainCount: 12 },
          { ip: "192.0.2.11", asn: "AS64500", subdomainCount: 4 },
        ],
      },
      {
        asn: "AS64501",
        ips: [{ ip: "198.51.100.8", asn: "AS64501", subdomainCount: 3 }],
      },
    ]);
  });

  test("groups IPs without an ASN together without dropping them", () => {
    const grouped = groupIpGroupsByAsn([
      { ip: "192.0.2.1", asn: null, subdomainCount: 1 },
      { ip: "192.0.2.2", asn: null, subdomainCount: 2 },
    ]);

    expect(grouped).toEqual([
      {
        asn: null,
        ips: [
          { ip: "192.0.2.1", asn: null, subdomainCount: 1 },
          { ip: "192.0.2.2", asn: null, subdomainCount: 2 },
        ],
      },
    ]);
  });
});
