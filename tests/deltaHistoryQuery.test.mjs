import { describe, expect, test } from "bun:test";
import {
  buildDeltaHistoryHref,
  buildDeltaHistorySearchParams,
} from "../lib/delta/historyQuery";

describe("buildDeltaHistorySearchParams", () => {
  test("uses the same period and calendar parameters for both endpoints", () => {
    const params = buildDeltaHistorySearchParams(
      { period: "month", month: "2026-12" },
      { organizationId: "42" },
    );

    expect(params.get("organizationId")).toBe("42");
    expect(params.get("period")).toBe("month");
    expect(params.get("month")).toBe("2026-12");
    expect(params.get("year")).toBeNull();
  });
});

describe("buildDeltaHistoryHref", () => {
  test("selects last_scan and clears previous scan and calendar selectors", () => {
    const href = buildDeltaHistoryHref(
      "targetId=42&period=year&year=2025&month=2025-12",
      { period: "last_scan" },
    );
    const params = new URLSearchParams(href.slice(1));

    expect(params.get("period")).toBe("last_scan");
    expect(params.get("year")).toBeNull();
    expect(params.get("month")).toBeNull();
    expect(params.get("targetId")).toBeNull();
  });

  test("selects the rolling week and clears the previous scan selection", () => {
    const href = buildDeltaHistoryHref(
      "targetId=42&period=year&year=2025&tab=history",
      { period: "week" },
    );
    const params = new URLSearchParams(href.slice(1));

    expect(params.get("period")).toBe("week");
    expect(params.get("year")).toBeNull();
    expect(params.get("month")).toBeNull();
    expect(params.get("targetId")).toBeNull();
    expect(params.get("tab")).toBe("history");
  });

  test("selects an explicit calendar month", () => {
    const href = buildDeltaHistoryHref("targetId=42&period=year&year=2025", {
      period: "month",
      month: "2026-12",
    });
    const params = new URLSearchParams(href.slice(1));

    expect(params.get("period")).toBe("month");
    expect(params.get("month")).toBe("2026-12");
    expect(params.get("year")).toBeNull();
    expect(params.get("targetId")).toBeNull();
  });

  test("selects an explicit calendar year", () => {
    const href = buildDeltaHistoryHref(
      "targetId=42&period=month&month=2026-12",
      { period: "year", year: "2026" },
    );
    const params = new URLSearchParams(href.slice(1));

    expect(params.get("period")).toBe("year");
    expect(params.get("year")).toBe("2026");
    expect(params.get("month")).toBeNull();
    expect(params.get("targetId")).toBeNull();
  });
});
