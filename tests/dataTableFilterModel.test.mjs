import { describe, expect, test } from "bun:test";
import {
  emptyFilterSelections,
  matchesScanFilters,
} from "../components/(platform)/dashboard/data-table-filter-model";
import { parseScannerHost } from "../components/(platform)/dashboard/scannerContracts";

const host = parseScannerHost({
  id: 11,
  scanId: 7,
  host: "api.example.com",
  asn: "AS64500",
  webserver: "nginx",
  open_ports: [
    {
      port: 443,
      service: "https",
      protocol: 6,
      version: null,
      transport: 6,
    },
  ],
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
});

describe("data table scan filters", () => {
  test("matches case-insensitive ASN and technology filters with exact status and port values", () => {
    const includeFilters = {
      ...emptyFilterSelections,
      asn: ["as64500"],
      httpStatus: ["200"],
      ports: ["443"],
      webTechStack: ["NGINX"],
    };

    expect(
      matchesScanFilters(host, includeFilters, emptyFilterSelections),
    ).toBe(true);
  });

  test("excludes a host when any excluded value matches", () => {
    const excludeFilters = {
      ...emptyFilterSelections,
      httpStatus: ["200"],
    };

    expect(
      matchesScanFilters(host, emptyFilterSelections, excludeFilters),
    ).toBe(false);
  });
});
