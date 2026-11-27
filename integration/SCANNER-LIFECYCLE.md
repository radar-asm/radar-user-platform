# Scanner lifecycle integration suite

## Purpose

This is a separate, opt-in integration test for the **real scanner lifecycle**. It extends the backend contract suite from PR #60 and validates one explicitly authorized scan from the frontend repository:

1. owner login and JWT validation through the frontend session verifier;
2. authenticated SSE connection and initial `connected` message;
3. preflight `GET /api/scan/current-active` and refuse to start if another scan is already running;
4. frontend request body against `StartScanRequestSchema` and `POST /api/scan` response against `StartScanResponseSchema`;
5. `scan:started` event against `ScannerEventSchema` and `ScanStartedPayloadSchema`;
6. active scan restoration through `GET /api/scan/current-active`;
7. progress events and host payloads against the frontend scanner event/host parsers;
8. terminal completion event (or explicit failure);
9. persisted scan-by-ID and latest-scan results against dedicated Zod response schemas, including host-to-scan identity consistency.

The test initiates **exactly one scan**. It is not part of `bun test`, the existing read-only backend integration command, or CI.

## Explicit authorization gate

This test performs a real scanner operation and may consume scanner resources. It must only be run against an organization and target for which the operator has authorization.

It will refuse to run unless all of these are configured:

- `RADAR_ALLOW_SCAN_MUTATION=true`
- `RADAR_TEST_SCAN_CONFIRMATION=I_AUTHORIZE_ONE_SCAN`
- `RADAR_TEST_SCAN_TARGET=<authorized domain>`
- `RADAR_TEST_OWNER_EMAIL`
- `RADAR_TEST_OWNER_PASSWORD`
- `JWT_SECRET`

The confirmation value is an execution guard, not proof of authorization. The operator remains responsible for selecting an authorized target. Do not send credentials, tokens, or secrets to anyone and do not commit them.

Optional:

- `RADAR_API_URL` (defaults to `http://localhost:8080`; point it to the intended local Docker API or test API explicitly).
- `RADAR_TEST_SCAN_IS_OSINT=true` to request OSINT mode. Default is `false`, which requires the target to be a verified organization accessible to the owner account.
- `RADAR_TEST_SCAN_TIMEOUT_MS` (default 1,200,000 ms; allowed range 60,000–2,700,000 ms).

Example environment setup (use your own values locally):

```dotenv
RADAR_API_URL=http://localhost:8080
RADAR_TEST_OWNER_EMAIL=<authorized owner email>
RADAR_TEST_OWNER_PASSWORD=<local secret>
JWT_SECRET=<backend JWT secret>
RADAR_TEST_SCAN_TARGET=<authorized organization domain>
RADAR_ALLOW_SCAN_MUTATION=true
RADAR_TEST_SCAN_CONFIRMATION=I_AUTHORIZE_ONE_SCAN
# RADAR_TEST_SCAN_IS_OSINT=true
# RADAR_TEST_SCAN_TIMEOUT_MS=1200000
```

Run only this command when ready:

```bash
bun run test:integration:scanner-lifecycle
```

## Mutation and request safety

Before making the scanner POST, the test checks `GET /api/scan/current-active` and refuses to proceed if another scan is already active.

The harness permits only:

- `POST /api/user/login` for authentication;
- **one** `POST /api/scan` per test process;
- authenticated `GET /api/events` for SSE;
- `GET /api/scan/current-active`, `GET /api/scan?scanId=...`, and `GET /api/scan/last?target=...` for lifecycle/readback validation.

Any other POST route is rejected by the harness. A second scanner POST is rejected. The test does not create users, organizations, memberships, invitations, or roles.

The existing `bun run test:integration:backend` suite remains read-only with respect to scanner execution and must not be replaced by this command.

## What a passing run proves

A passing run means that, for the selected target and execution:

- the frontend validated the request payload with `StartScanRequestSchema`, and the backend accepted it and returned the expected start DTO;
- the SSE stream delivered the start event and a terminal completion event;
- events associated with the scan passed the frontend event contract;
- discovered/updated host payloads passed `parseScannerHost`;
- the active-scan endpoint returned a valid response shape and, while the scan remained active, identified the same scan and organization;
- persisted scan detail and latest-scan readback matched the started `scanId`;
- every returned host belonged to that same scan.

A run that ends with `scan:failed`, malformed events, timeout, or response-contract mismatch fails and reports the stage. A successful HTTP response from `POST /api/scan` alone is not considered a passing lifecycle.

## Limitations

- This is an end-to-end test against one real target, not a deterministic unit test. Scanner discovery results and duration depend on the target and external infrastructure.
- It does not assert that a particular number of subdomains, ports, technologies, or vulnerabilities must be discovered; those are target-dependent.
- It validates the scan result envelopes and every returned host through existing host parsing. Deep validation of individual IP-group and host-detail DTOs remains outside this lifecycle test.
- It does not test worker internals or webhook delivery authentication; those belong to backend tests.
- The test does not attempt to run from the authoring environment. The operator executes it locally after reviewing the target and authorization gate.
