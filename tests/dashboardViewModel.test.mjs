import { describe, expect, test } from "bun:test";
import {
  getDashboardTableView,
  getStreamedFilterOptions,
  getTableFilterOptions,
} from "../components/(platform)/dashboard/dashboard-view-model";
import { parseScannerHost } from "../components/(platform)/dashboard/scannerContracts";

const activeScan = {
  scanId: 7,
  organizationId: 3,
  status: "running",
  targetRoot: "example.com",
  createdAt: "2025-01-01T00:00:00.000Z",
};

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

describe("dashboard view model", () => {
  test("keeps a view selection only for its organization and active scan", () => {
    expect(
      getDashboardTableView(
        { organizationId: 3, scanId: 7, view: "history" },
        3,
        activeScan,
      ),
    ).toBe("history");
    expect(
      getDashboardTableView(
        { organizationId: 3, scanId: 7, view: "history" },
        3,
        { ...activeScan, scanId: 8 },
      ),
    ).toBe("live");
  });

  test("derives streamed filter options from scanner hosts", () => {
    expect(getStreamedFilterOptions([host])).toEqual({
      ASN: ["AS64500"],
      httpStatus: [200],
      Ports: [443],
      webTechStack: ["nginx"],
    });
  });

  test("preserves non-empty ASN values without trimming them", () => {
    const hostWithWhitespaceAsn = parseScannerHost({
      id: 12,
      scanId: 7,
      host: "other.example.com",
      asn: " ",
      open_ports: [],
    });

    expect(getStreamedFilterOptions([hostWithWhitespaceAsn]).ASN).toEqual([
      " ",
    ]);
  });

  test("merges live server options with streamed values without duplicates", () => {
    const streamedFilters = {
      ASN: ["AS64500"],
      httpStatus: [200],
      Ports: [443],
      webTechStack: ["nginx"],
    };
    const liveFilters = {
      ASN: ["AS64500", "AS64501"],
      httpStatus: [200, 201],
      Ports: [443, 8443],
      webTechStack: ["nginx", "Apache"],
    };

    expect(
      getTableFilterOptions(true, undefined, liveFilters, streamedFilters),
    ).toEqual({
      ASN: ["AS64500", "AS64501"],
      httpStatus: [200, 201],
      Ports: [443, 8443],
      webTechStack: ["nginx", "Apache"],
    });
  });
});
