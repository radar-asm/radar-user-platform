import { describe, expect, test } from "bun:test";
import {
  DeltaDetailsRequestSchema,
  DeltaDetailsResponseSchema,
  DeltaHistoricResponseSchema,
  DeltaScanIdParamSchema,
} from "../lib/delta/contracts";

describe("delta request contracts", () => {
  test("accepts a positive scan ID from the route query", () => {
    expect(DeltaScanIdParamSchema.safeParse("12").data).toBe(12);

    for (const value of ["0", "-1", "1.5", "1e2", "abc", ""]) {
      expect(DeltaScanIdParamSchema.safeParse(value).success).toBe(false);
    }
  });

  test("accepts the backend custom delta request shape", () => {
    expect(
      DeltaDetailsRequestSchema.safeParse({
        currentScanId: 12,
        previousScanId: 11,
        filters: {
          ports: [22, 443],
          webservers: ["nginx", "Apache"],
          missing_headers: ["hsts", "csp"],
          infrastructure: {
            isCloud: true,
            countries: ["AR", "US"],
          },
          app_status: [0, 1],
        },
      }).success,
    ).toBe(true);
  });

  test("rejects invalid IDs, filters and undeclared request fields", () => {
    expect(
      DeltaDetailsRequestSchema.safeParse({ currentScanId: 0 }).success,
    ).toBe(false);
    expect(
      DeltaDetailsRequestSchema.safeParse({
        currentScanId: 12,
        previousScanId: -1,
      }).success,
    ).toBe(false);
    expect(
      DeltaDetailsRequestSchema.safeParse({
        currentScanId: 12,
        filters: { ports: [22.5] },
      }).success,
    ).toBe(false);
    expect(
      DeltaDetailsRequestSchema.safeParse({
        currentScanId: 12,
        unexpected: true,
      }).success,
    ).toBe(false);
  });
});

describe("delta response contracts", () => {
  test("accepts the backend historic delta response", () => {
    expect(
      DeltaHistoricResponseSchema.safeParse({
        success: true,
        data: [
          {
            id: 12,
            createdAt: "2026-11-26T10:00:00.000Z",
            added: 3,
            removed: 1,
            mutated: 2,
          },
        ],
      }).success,
    ).toBe(true);
  });

  test("rejects malformed historic delta counters and IDs", () => {
    expect(
      DeltaHistoricResponseSchema.safeParse({
        success: true,
        data: [
          {
            id: 0,
            createdAt: "2026-11-26T10:00:00.000Z",
            added: -1,
            removed: 1,
            mutated: 2,
          },
        ],
      }).success,
    ).toBe(false);
  });

  test("accepts the backend custom delta response", () => {
    expect(
      DeltaDetailsResponseSchema.safeParse({
        success: true,
        data: [
          {
            host: "api.example.com",
            changeType: 3,
            field: "status_code",
            oldValue: "200",
            newValue: "403",
            createdAt: "2026-11-26T10:00:00.000Z",
          },
        ],
      }).success,
    ).toBe(true);

    expect(
      DeltaDetailsResponseSchema.safeParse({
        success: true,
        data: [
          {
            host: "api.example.com",
            changeType: 1,
            field: null,
            oldValue: null,
            newValue: null,
            createdAt: "2026-11-26T10:00:00.000Z",
          },
        ],
      }).success,
    ).toBe(true);
  });

  test("rejects unsupported change types and malformed delta fields", () => {
    expect(
      DeltaDetailsResponseSchema.safeParse({
        success: true,
        data: [
          {
            host: "api.example.com",
            changeType: 4,
            field: "status_code",
            oldValue: "200",
            newValue: "403",
            createdAt: "2026-11-26T10:00:00.000Z",
          },
        ],
      }).success,
    ).toBe(false);
  });
});
