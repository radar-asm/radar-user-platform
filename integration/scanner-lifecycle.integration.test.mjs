import { beforeAll, describe, expect, test } from "bun:test";
import {
  LoginUpstreamSuccessSchema,
  SessionClaimsSchema,
} from "../lib/auth/contracts";
import { verifySessionToken } from "../lib/auth/session";
import {
  CurrentActiveScanResponseSchema,
  LatestScanResponseSchema,
  ScanByIdResponseSchema,
  ScanStartedPayloadSchema,
  ScannerEventSchema,
  StartScanRequestSchema,
  StartScanResponseSchema,
  parseScannerHost,
  parseScannerSseMessage,
} from "../components/(platform)/dashboard/scannerContracts";

const apiBaseUrl = (
  process.env.RADAR_API_URL ?? "http://localhost:8080"
).replace(/\/$/, "");
const ownerEmail = process.env.RADAR_TEST_OWNER_EMAIL;
const ownerPassword = process.env.RADAR_TEST_OWNER_PASSWORD;
const scanTarget = process.env.RADAR_TEST_SCAN_TARGET?.trim();
const scanIsOsint = process.env.RADAR_TEST_SCAN_IS_OSINT === "true";
const scanConfirmation = "I_AUTHORIZE_ONE_SCAN";
const maxScanWaitMs = Number(
  process.env.RADAR_TEST_SCAN_TIMEOUT_MS ?? 1_200_000,
);
const scannerIntegrationAuthorized =
  Boolean(
    ownerEmail && ownerPassword && scanTarget && process.env.JWT_SECRET,
  ) &&
  process.env.RADAR_ALLOW_SCAN_MUTATION === "true" &&
  process.env.RADAR_TEST_SCAN_CONFIRMATION === scanConfirmation;
const scannerIntegration = describe.skipIf(!scannerIntegrationAuthorized);

let ownerToken;
let scanStartAttempts = 0;

function requireScanAuthorization() {
  const missing = [
    ["RADAR_TEST_OWNER_EMAIL", ownerEmail],
    ["RADAR_TEST_OWNER_PASSWORD", ownerPassword],
    ["RADAR_TEST_SCAN_TARGET", scanTarget],
    ["JWT_SECRET", process.env.JWT_SECRET],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing scanner integration environment variables: ${missing.join(", ")}`,
    );
  }

  if (process.env.RADAR_ALLOW_SCAN_MUTATION !== "true") {
    throw new Error(
      "Scanner integration is opt-in. Set RADAR_ALLOW_SCAN_MUTATION=true to authorize exactly one scan.",
    );
  }

  if (process.env.RADAR_TEST_SCAN_CONFIRMATION !== scanConfirmation) {
    throw new Error(
      `Set RADAR_TEST_SCAN_CONFIRMATION=${scanConfirmation} only after confirming authorization for the target.`,
    );
  }

  if (
    !Number.isSafeInteger(maxScanWaitMs) ||
    maxScanWaitMs < 60_000 ||
    maxScanWaitMs > 2_700_000
  ) {
    throw new Error(
      "RADAR_TEST_SCAN_TIMEOUT_MS must be between 60000 and 2700000.",
    );
  }
}

async function requestJson(path, options = {}) {
  const method = options.method ?? "GET";

  if (method === "POST" && path !== "/api/user/login" && path !== "/api/scan") {
    throw new Error(
      `POST is not allowed by the scanner integration harness: ${path}`,
    );
  }

  if (method === "POST" && path === "/api/scan") {
    scanStartAttempts += 1;
    if (scanStartAttempts !== 1) {
      throw new Error(
        "The scanner integration suite may initiate exactly one scan.",
      );
    }
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return { response, body };
}

async function loginOwner() {
  const { response, body } = await requestJson("/api/user/login", {
    method: "POST",
    body: { email: ownerEmail, password: ownerPassword },
  });

  expect(
    response.status,
    "Owner login must succeed before scanner integration",
  ).toBe(200);
  const parsedLogin = LoginUpstreamSuccessSchema.safeParse(body);
  expect(
    parsedLogin.success,
    "Login response must satisfy LoginUpstreamSuccessSchema",
  ).toBe(true);
  if (!parsedLogin.success) throw new Error(parsedLogin.error.message);

  const claims = await verifySessionToken(parsedLogin.data.token);
  expect(
    claims,
    "Frontend session verifier must accept the owner JWT",
  ).not.toBeNull();
  if (!claims) throw new Error("Owner JWT failed frontend verification.");

  const parsedClaims = SessionClaimsSchema.safeParse(claims);
  expect(
    parsedClaims.success,
    "Owner JWT claims must satisfy SessionClaimsSchema",
  ).toBe(true);
  if (!parsedClaims.success) throw new Error(parsedClaims.error.message);

  expect(parsedClaims.data.email).toBe(parsedLogin.data.user.email);
  expect(parsedClaims.data.role).toBe(parsedLogin.data.user.role);
  expect(parsedClaims.data.tenant_type).toBe(parsedLogin.data.user.tenant_type);

  ownerToken = parsedLogin.data.token;
}

function getExpectedTargetRoot(target) {
  const withProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(target)
    ? target
    : `https://${target}`;
  return new URL(withProtocol).hostname.toLowerCase().replace(/\.$/, "");
}

async function openScannerEventStream(token) {
  const controller = new AbortController();
  const response = await fetch(`${apiBaseUrl}/api/events`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "text/event-stream",
      "Accept-Encoding": "identity",
    },
    cache: "no-store",
    signal: controller.signal,
  });

  expect(
    response.status,
    "SSE endpoint must accept the authenticated owner",
  ).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/event-stream");
  if (!response.body) throw new Error("SSE response has no readable body.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const state = { buffer: "" };

  return {
    controller,
    reader,
    async nextMessage(timeoutMs) {
      const deadline = Date.now() + timeoutMs;

      while (true) {
        const boundary = state.buffer.search(/\r?\n\r?\n/);
        if (boundary >= 0) {
          const separator =
            state.buffer.slice(boundary).match(/^\r?\n\r?\n/)?.[0] ?? "\n\n";
          const block = state.buffer.slice(0, boundary);
          state.buffer = state.buffer.slice(boundary + separator.length);

          const data = block
            .split(/\r?\n/)
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5).trimStart())
            .join("\n");

          if (!data) continue;
          return JSON.parse(data);
        }

        const remaining = deadline - Date.now();
        if (remaining <= 0) {
          throw new Error("Timed out waiting for the scanner SSE lifecycle.");
        }

        let timer;
        try {
          const result = await Promise.race([
            reader.read(),
            new Promise((_, reject) => {
              timer = setTimeout(
                () =>
                  reject(new Error("Timed out waiting for scanner SSE data.")),
                remaining,
              );
            }),
          ]);

          if (result.done)
            throw new Error(
              "Scanner SSE stream closed before a terminal event.",
            );
          state.buffer += decoder.decode(result.value, { stream: true });
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
    },
    async close() {
      controller.abort();
      await reader.cancel().catch(() => undefined);
    },
  };
}

async function readInitialConnection(stream) {
  const message = await stream.nextMessage(15_000);
  const parsed = parseScannerSseMessage(JSON.stringify(message));
  expect(parsed.kind).toBe("connected");
}

function getEventScanId(event) {
  const candidate = event.payload.scanId ?? event.scanId;
  return typeof candidate === "number" ? candidate : null;
}

function isTerminalEvent(event) {
  return (
    event.status === "completed" ||
    event.status === "failed" ||
    event.event === "scan:finished" ||
    event.event === "scan:completed" ||
    event.event === "scan:failed"
  );
}

async function waitForScanLifecycle(
  stream,
  scanId,
  expectedTargetRoot,
  organizationId,
  createdAt,
) {
  const deadline = Date.now() + maxScanWaitMs;
  let startedEvent = null;
  let terminalEvent = null;
  let matchingHostEvents = 0;
  let matchingEvents = 0;

  while (!terminalEvent) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      throw new Error(
        `Scan ${scanId} did not emit a terminal SSE event within ${maxScanWaitMs}ms.`,
      );
    }

    const rawMessage = await stream.nextMessage(remaining);
    const parsedMessage = parseScannerSseMessage(JSON.stringify(rawMessage));
    if (parsedMessage.kind === "connected") continue;

    const event = ScannerEventSchema.parse(parsedMessage.event);
    const eventScanId = getEventScanId(event);

    if (event.event === "scan:started") {
      const payload = ScanStartedPayloadSchema.parse(event.payload);
      if (payload.scanId !== scanId) continue;

      expect(payload.organizationId).toBe(organizationId);
      expect(payload.targetRoot).toBe(expectedTargetRoot);
      expect(payload.createdAt).toBe(createdAt);
      startedEvent = event;
      matchingEvents += 1;
      continue;
    }

    if (eventScanId !== scanId) continue;
    matchingEvents += 1;

    if (event.event === "host:discovered" || event.event === "host:updated") {
      const host = parseScannerHost(event.payload);
      expect(Number(host.scanId)).toBe(scanId);
      matchingHostEvents += 1;
    }

    if (isTerminalEvent(event)) {
      terminalEvent = event;
    }
  }

  expect(
    startedEvent,
    "SSE must emit scan:started for the POST scanId",
  ).not.toBeNull();
  expect(matchingEvents).toBeGreaterThan(1);
  expect(terminalEvent).not.toBeNull();

  if (
    terminalEvent?.status === "failed" ||
    terminalEvent?.event === "scan:failed"
  ) {
    throw new Error(
      `Backend reported scan ${scanId} as failed: ${JSON.stringify({
        event: terminalEvent.event,
        status: terminalEvent.status,
        payloadKeys: Object.keys(terminalEvent.payload),
      })}`,
    );
  }

  expect(
    terminalEvent?.status === "completed" ||
      terminalEvent?.event === "scan:finished" ||
      terminalEvent?.event === "scan:completed",
    "Scanner lifecycle must end with a completed event",
  ).toBe(true);

  return { matchingEvents, matchingHostEvents, terminalEvent };
}

beforeAll(async () => {
  if (!scannerIntegrationAuthorized) return;
  requireScanAuthorization();
  await loginOwner();
}, 30_000);

scannerIntegration(
  "Backend contract integration — scanner lifecycle (one authorized scan)",
  () => {
    test(
      "POST start, SSE lifecycle, active context and persisted results satisfy frontend contracts",
      async () => {
        const expectedTargetRoot = getExpectedTargetRoot(scanTarget);
        const preflightActiveResponse = await requestJson(
          "/api/scan/current-active",
          {
            token: ownerToken,
          },
        );
        expect(preflightActiveResponse.response.status).toBe(200);
        const parsedPreflightActive = CurrentActiveScanResponseSchema.safeParse(
          preflightActiveResponse.body,
        );
        expect(
          parsedPreflightActive.success,
          "Preflight current-active response must satisfy CurrentActiveScanResponseSchema",
        ).toBe(true);
        if (!parsedPreflightActive.success) {
          throw new Error(parsedPreflightActive.error.message);
        }
        if (parsedPreflightActive.data.data) {
          throw new Error(
            `An active scan already exists (scanId=${parsedPreflightActive.data.data.scanId}); refusing to start another scan.`,
          );
        }

        const stream = await openScannerEventStream(ownerToken);

        try {
          await readInitialConnection(stream);

          const scanRequest = StartScanRequestSchema.parse({
            target: scanTarget,
            isOsintMode: scanIsOsint,
          });
          const { response, body } = await requestJson("/api/scan", {
            method: "POST",
            token: ownerToken,
            body: scanRequest,
          });

          expect(
            response.status,
            "POST /api/scan must accept the explicitly authorized target",
          ).toBe(200);

          const parsedStart = StartScanResponseSchema.safeParse(body);
          expect(
            parsedStart.success,
            "POST /api/scan response must satisfy StartScanResponseSchema",
          ).toBe(true);
          if (!parsedStart.success) throw new Error(parsedStart.error.message);

          const started = parsedStart.data;
          expect(started.status).toBe("processing");
          expect(started.scanStatus).toBe("running");
          expect(started.target).toBe(expectedTargetRoot);

          const activeResponse = await requestJson("/api/scan/current-active", {
            token: ownerToken,
          });
          expect(activeResponse.response.status).toBe(200);
          const parsedActive = CurrentActiveScanResponseSchema.safeParse(
            activeResponse.body,
          );
          expect(
            parsedActive.success,
            "GET /api/scan/current-active must satisfy CurrentActiveScanResponseSchema after start",
          ).toBe(true);
          if (!parsedActive.success)
            throw new Error(parsedActive.error.message);

          expect(
            parsedActive.data.data,
            "The newly started scan must be visible through current-active",
          ).not.toBeNull();
          if (parsedActive.data.data) {
            expect(parsedActive.data.data.scanId).toBe(started.scanId);
            expect(parsedActive.data.data.organization_id).toBe(
              started.organizationId,
            );
            expect(parsedActive.data.data.target_root).toBe(expectedTargetRoot);
            expect(parsedActive.data.data.status).toBe("running");
          }

          const lifecycle = await waitForScanLifecycle(
            stream,
            started.scanId,
            expectedTargetRoot,
            started.organizationId,
            started.createdAt,
          );

          const detailResponse = await requestJson(
            `/api/scan?scanId=${started.scanId}`,
            {
              token: ownerToken,
            },
          );
          expect(detailResponse.response.status).toBe(200);
          const parsedDetail = ScanByIdResponseSchema.safeParse(
            detailResponse.body,
          );
          expect(
            parsedDetail.success,
            "GET /api/scan?scanId must satisfy ScanByIdResponseSchema after completion",
          ).toBe(true);
          if (!parsedDetail.success)
            throw new Error(parsedDetail.error.message);

          expect(parsedDetail.data.data.scanId).toBe(started.scanId);
          expect(parsedDetail.data.data.pagination.total).toBe(
            parsedDetail.data.data.totalHosts,
          );
          if (parsedDetail.data.data.hosts.length > 0) {
            expect(lifecycle.matchingHostEvents).toBeGreaterThan(0);
          }
          for (const host of parsedDetail.data.data.hosts) {
            expect(Number(host.scanId)).toBe(started.scanId);
          }

          const latestResponse = await requestJson(
            `/api/scan/last?target=${encodeURIComponent(expectedTargetRoot)}`,
            { token: ownerToken },
          );
          expect(latestResponse.response.status).toBe(200);
          const parsedLatest = LatestScanResponseSchema.safeParse(
            latestResponse.body,
          );
          expect(
            parsedLatest.success,
            "GET /api/scan/last must satisfy LatestScanResponseSchema after completion",
          ).toBe(true);
          if (!parsedLatest.success)
            throw new Error(parsedLatest.error.message);

          expect(parsedLatest.data.scanId).toBe(started.scanId);
          expect(parsedLatest.data.pagination.total).toBe(
            parsedLatest.data.totalHosts,
          );
          expect(parsedLatest.data.totalHosts).toBe(
            parsedDetail.data.data.totalHosts,
          );
          expect(
            parsedLatest.data.hosts.map((host) => Number(host.id)),
          ).toEqual(
            parsedDetail.data.data.hosts.map((host) => Number(host.id)),
          );
          for (const host of parsedLatest.data.hosts) {
            expect(Number(host.scanId)).toBe(started.scanId);
          }

          console.info("[SCANNER INTEGRATION] Lifecycle contract passed:", {
            scanId: started.scanId,
            organizationId: started.organizationId,
            targetRoot: expectedTargetRoot,
            matchingEvents: lifecycle.matchingEvents,
            matchingHostEvents: lifecycle.matchingHostEvents,
            persistedHosts: parsedDetail.data.data.hosts.length,
            totalHosts: parsedDetail.data.data.totalHosts,
          });
        } finally {
          await stream.close();
        }
      },
      maxScanWaitMs + 60_000,
    );
  },
);
