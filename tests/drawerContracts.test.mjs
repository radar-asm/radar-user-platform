import { describe, expect, test } from "bun:test";
import { parseHostDetailResponse } from "../components/(platform)/drawer/contracts";

const hostDetail = {
  target: {
    id: 11,
    host: "api.example.com",
    ip: "192.0.2.10",
    title: null,
    statusCode: 200,
    webserver: "nginx",
    appStatus: 1,
    priority: 1,
    cdn: 0,
    rootDomain: "example.com",
    hsts: true,
    csp: false,
    xfo: true,
    nosniff: true,
  },
  ports: [
    {
      port: 443,
      service: "https",
      protocol: 6,
      version: null,
      transport: 6,
    },
  ],
  httpStack: [{ name: "nginx", version: null }],
  infra: null,
  whois: null,
  recentChanges: [],
  sharedInfra: [],
  proximityNotice: null,
};

describe("host detail response contract", () => {
  test("parses a validated host detail response", () => {
    expect(
      parseHostDetailResponse({ success: true, data: hostDetail }),
    ).toEqual(hostDetail);
  });

  test("accepts the explicit no-detail response", () => {
    expect(parseHostDetailResponse({ success: true, data: null })).toBeNull();
  });

  test("rejects malformed host detail data", () => {
    expect(() =>
      parseHostDetailResponse({
        success: true,
        data: { ...hostDetail, ports: [{ port: "invalid" }] },
      }),
    ).toThrow();
  });
});
