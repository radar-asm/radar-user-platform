import { describe, expect, test } from "bun:test";
import {
  createInitialScannerRuntimeState,
  transitionScannerEvent,
} from "../components/(platform)/dashboard/scannerEventState";

const summary = {
  globalRiskScore: "HIGH",
  totalAssets: 1,
  criticalHosts: 1,
  totalVulnerabilities: 2,
  verifiedServers: 1,
};

function createStartedEvent(scanId = 7) {
  return {
    event: "scan:started",
    status: "processing",
    tenantId: 3,
    payload: {
      scanId,
      organizationId: 9,
      targetRoot: "example.com",
      status: "running",
      createdAt: "2026-11-26T12:00:00.000Z",
    },
  };
}

function createHostEvent(overrides = {}) {
  return {
    event: "host:discovered",
    status: "processing",
    payload: {
      id: 11,
      scanId: 7,
      host: "api.example.com",
      status: "success",
      ip: "203.0.113.10",
      priority: 25,
      ...overrides,
    },
  };
}

function createRunningState(scanId = 7) {
  return transitionScannerEvent(
    createInitialScannerRuntimeState(),
    createStartedEvent(scanId),
  ).state;
}

describe("scanner live state transitions", () => {
  test("starts a scan and carries optional tenant identity", () => {
    const result = transitionScannerEvent(
      createInitialScannerRuntimeState(),
      createStartedEvent(),
    );

    expect(result.state.activeScan).toEqual({
      scanId: 7,
      organizationId: 9,
      tenantId: 3,
      status: "running",
      targetRoot: "example.com",
      createdAt: "2026-11-26T12:00:00.000Z",
    });
    expect(result.state.loading).toBe(true);
  });

  test("clears previous live data only when a different scan starts", () => {
    const state = {
      ...createRunningState(7),
      liveHosts: [{ host: "old.example.com" }],
      liveSummary: summary,
      livePagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      },
      liveFilters: {
        httpStatus: [200],
        Ports: [443],
        ASN: [],
        webTechStack: [],
      },
    };

    const sameScan = transitionScannerEvent(state, createStartedEvent(7));
    expect(sameScan.state.liveHosts).toEqual(state.liveHosts);
    expect(sameScan.state.liveSummary).toEqual(summary);
    expect(sameScan.state.livePagination).toEqual(state.livePagination);
    expect(sameScan.state.liveFilters).toEqual(state.liveFilters);

    const nextScan = transitionScannerEvent(state, createStartedEvent(8));
    expect(nextScan.state.activeScan?.scanId).toBe(8);
    expect(nextScan.state.liveHosts).toEqual([]);
    expect(nextScan.state.liveSummary).toBeNull();
    expect(nextScan.state.livePagination).toBeUndefined();
    expect(nextScan.state.liveFilters).toBeUndefined();
  });

  test("adds a discovered host and merges later updates by hostname", () => {
    const state = createRunningState();
    const discovered = transitionScannerEvent(state, createHostEvent());

    expect(discovered.state.liveHosts).toHaveLength(1);
    expect(discovered.state.liveHosts[0]).toMatchObject({
      host: "api.example.com",
      ip: "203.0.113.10",
      priority: 25,
    });

    const updated = transitionScannerEvent(discovered.state, {
      ...createHostEvent({
        status: "processing",
        ip: "203.0.113.20",
        priority: 45,
      }),
      event: "host:updated",
      status: "success",
    });

    expect(updated.state.liveHosts).toHaveLength(1);
    expect(updated.state.liveHosts[0]).toMatchObject({
      host: "api.example.com",
      ip: "203.0.113.20",
      priority: 45,
    });
  });

  test("ignores events belonging to an older or unknown scan", () => {
    const state = createRunningState(8);
    const staleEvent = createHostEvent({ scanId: 7 });

    expect(transitionScannerEvent(state, staleEvent).state).toBe(state);
    expect(
      transitionScannerEvent(state, {
        ...staleEvent,
        payload: { ...staleEvent.payload, scanId: undefined },
        scanId: undefined,
      }).state,
    ).toBe(state);
  });

  test("does not accept host updates after the active scan has completed", () => {
    const running = createRunningState();
    const completed = transitionScannerEvent(running, {
      event: "scan:finished",
      status: "completed",
      payload: { scanId: 7, summary },
    }).state;

    const afterCompletion = transitionScannerEvent(
      completed,
      createHostEvent(),
    );
    expect(afterCompletion.state).toBe(completed);
    expect(afterCompletion.state.activeScan?.status).toBe("completed");
  });

  test("completes a scan and stores a valid summary", () => {
    const result = transitionScannerEvent(createRunningState(), {
      event: "scan:finished",
      status: "completed",
      payload: { scanId: 7, summary },
    });

    expect(result.state.activeScan?.status).toBe("completed");
    expect(result.state.loading).toBe(false);
    expect(result.state.liveSummary).toEqual(summary);
    expect(result.notification).toBeUndefined();
  });

  test("completes even when the optional summary is invalid and reports it", () => {
    const result = transitionScannerEvent(createRunningState(), {
      event: "scan:completed",
      status: "completed",
      payload: { scanId: 7, summary: { totalAssets: "not-a-number" } },
    });

    expect(result.state.activeScan?.status).toBe("completed");
    expect(result.state.loading).toBe(false);
    expect(result.notification).toBe(
      "Scan completed, but its summary could not be loaded",
    );
  });

  test("marks the active scan failed and returns the user notification", () => {
    const result = transitionScannerEvent(createRunningState(), {
      event: "scan:failed",
      status: "failed",
      payload: { scanId: 7 },
    });

    expect(result.state.activeScan?.status).toBe("failed");
    expect(result.state.loading).toBe(false);
    expect(result.notification).toBe("The scan could not be finalized");
  });

  test("rejects a malformed scan-start payload instead of changing state", () => {
    expect(() =>
      transitionScannerEvent(createInitialScannerRuntimeState(), {
        event: "scan:started",
        status: "processing",
        payload: {
          scanId: 0,
          organizationId: 9,
          targetRoot: "",
          status: "running",
          createdAt: "bad",
        },
      }),
    ).toThrow();
  });
});
