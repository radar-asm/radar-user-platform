# Backend contract integration suite

## Purpose

This suite runs from the **frontend repository** and checks the frontend's existing Zod contracts against live JSON returned by the Render backend:

- API: `https://radar-api-test.onrender.com`
- Base branch: `feat/auth-zod-boundaries` (the current Zod work from PRs #57, #58 and #59)
- Command: `bun run test:integration:backend`

It is deliberately separate from `bun test`. Normal unit tests and CI do not depend on the availability of the remote backend.

## Configuration

Set these variables in the local environment or a local `.env` file. Do not commit credentials or JWT secrets.

```bash
RADAR_API_URL=https://radar-api-test.onrender.com
RADAR_TEST_OWNER_EMAIL=owner@nmap.org
RADAR_TEST_OWNER_PASSWORD=<owner password>
RADAR_TEST_AUDITOR_EMAIL=auditor@auditor.com
RADAR_TEST_AUDITOR_PASSWORD=<auditor password>
JWT_SECRET=<same JWT secret used by the frontend session verifier>
```

Run:

```bash
bun run test:integration:backend
```

The owner account is expected to be a `company_internal` tenant and the auditor account an `mssp_auditor` tenant. The owner account must have at least one organization and at least one completed scan containing hosts. The suite derives organization, scan and domain identifiers from live responses; it does not hardcode IDs.

## Safety and mutation boundaries

Allowed requests in this suite:

- `POST /api/user/login` only, to authenticate the two test accounts and check the login/JWT contract.
- `GET` requests for organization, scanner, asset, Delta history and report data.
- `POST /api/delta`, which computes a comparison over existing scans and does not start a scan.

**The suite does not call `POST /api/scan`.** The harness explicitly rejects POST requests to any path other than login and Delta. It does not create users, organizations, memberships or invitations, and it does not change roles.

## Test order and current coverage

The suite follows the proposed sequence:

1. **Authentication** — owner/auditor login response, JWT signature and claims through the frontend `verifySessionToken` and `SessionClaimsSchema`; a correctly signed expired JWT is rejected by the frontend verifier, and invalid credentials are checked as an expected authentication rejection.
2. **Organizations** — `GET /api/my-organizations` parsed by `OrganizationListResponseSchema`.
3. **Roles and membership** — owner reads members and invitations using `MembersResponseSchema` and `InvitationsResponseSchema`; auditor is denied access to an organization outside its membership.
4. **Scanner read paths** — `GET /api/scan/current-active` is parsed by `CurrentActiveScanResponseSchema`; `GET /api/scan/last` is checked against its actual backend top-level shape and each host is parsed by `parseScannerHost` (there is no dedicated frontend Zod schema for the full latest-scan DTO yet).
5. **Assets** — latest scan hosts are parsed through `parseScannerHost`; scan detail, IP groups, IP-hosts and host detail are checked for successful response envelopes.
6. **Delta** — `GET /api/delta/historic` is parsed by `DeltaHistoricResponseSchema`; `POST /api/delta` is parsed by `DeltaDetailsResponseSchema`.
7. **CVEs** — there is no standalone CVE route in the backend router currently inspected. CVE records are embedded in host data and validated by the frontend's `HostAssetSchema` through `parseScannerHost` (CVE ID, severity, score and description).
8. **Reports** — `GET /api/scan/report?scanId=...` must return a non-empty PDF.
9. **Security and tenant isolation** — protected reads reject missing/invalid tokens; auditor cannot read the owner's organization members or retrieve an owner scan by ID.

The scanner portion is intentionally **read-only**. It does not connect to SSE or attempt to create a scan.

## Results

**Execution status: pending live execution.**

The suite has been authored against the frontend Zod contracts and backend route/controller definitions. It has not been executed against Render from the authoring environment because outbound DNS/network access is unavailable there. No contract has therefore been marked as passing or failing, and no observed backend payload has been fabricated.

When run locally, Bun's assertion output identifies the failing endpoint and Zod issue path. For every actual contract mismatch, append a result below with:

- endpoint and HTTP status;
- exact frontend schema name and failing Zod paths;
- sanitized backend response shape (remove tokens, email addresses and other secrets);
- whether the frontend currently handles the response safely.

Passing contracts should not be added to the mismatch log.

### Contract gaps identified before live execution

- `GET /api/scan/last` returns the backend `RadarReport` shape (`scanId`, `createdAt`, `previousAssetsCount`, `totalHosts`, `summary`, `filters`, `pagination`, `hosts`). The frontend currently has no dedicated Zod schema for this top-level response. `InitialHostsSchema` is not an appropriate substitute: it describes a different initial-host payload and requires `targetRoot`, which the backend `getLatestScanDashboard` response does not return. The integration suite therefore validates the actual top-level fields needed to continue and applies the existing `parseScannerHost` contract to each host. A dedicated `LatestScanResponseSchema` should be added after the live response is confirmed.
- The frontend does have a host-level CVE contract inside `HostAssetSchema`; it is not exported independently. The suite exercises it by parsing real hosts and checks the normalized vulnerability records.
- The scan-by-ID, IP-group, IP-host and host-detail endpoints currently have no dedicated frontend Zod DTOs in the scanner contract module. The suite checks their HTTP success envelopes; detailed port, HTTP-stack and vulnerability records are covered through `parseScannerHost` where the latest-scan endpoint exposes them. A typed host-detail/IP-group contract remains a separate follow-up.

These are static contract-surface findings from the current source, not observed live-response failures. Add actual mismatches below after running the suite.

### Observed contract mismatches

_None recorded yet; live execution is pending._

## Unhappy-path coverage recommended for frontend resilience

The integration suite prioritizes successful data contracts plus expected authorization denials. The following cases should receive explicit frontend behavior tests so a valid backend error or empty state does not crash or erase useful UI state:

| Endpoint / flow                                                                                                                                       | Unhappy path to cover                                                                                      | Expected frontend behavior                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /api/user/login`                                                                                                                                | 400/401, malformed success envelope, invalid/expired JWT, claims/user mismatch                             | No session cookie; show authentication error; never expose token to browser JSON                                                           |
| `GET /api/my-organizations`                                                                                                                           | 401/403, malformed DTO, empty `data`                                                                       | Distinguish load/contract error from a valid empty organization list; retain prior provider state on failed refresh                        |
| `GET /api/org/members`, `GET /api/org/invite/list`                                                                                                    | 401/403/404, malformed member/invitation DTO, empty arrays                                                 | Show permission/load state; empty arrays render as empty state rather than contract failure                                                |
| `GET /api/scan/current-active`                                                                                                                        | `data: null`, 401, 5xx, malformed active-scan DTO                                                          | Treat null as no active scan; surface auth/service failures without interpreting them as empty scan results                                |
| `GET /api/scan/last`, `GET /api/scan?scanId=...`                                                                                                      | No completed scan, empty host list, invalid ID (400), inaccessible scan (404), malformed host              | Distinguish no scan from failed request; do not render partially parsed host data                                                          |
| `GET /api/scan/ips`, `GET /api/scan/ip/hosts`, `GET /api/scan/host` (the latter currently receives a target ID in the query parameter named `scanId`) | Empty groups/hosts, invalid IP or scan ID (400), inaccessible scan (404), malformed asset DTO              | Render explicit empty states and handle 4xx without breaking the dashboard                                                                 |
| `GET /api/delta/historic`, `POST /api/delta`                                                                                                          | No history (empty array), premium denial (403), invalid/inaccessible scan (400/404), malformed change item | Empty history is valid; permission and request errors must not be rendered as zero changes                                                 |
| Host CVE/enrichment fields                                                                                                                            | No matching CVE, empty enrichment, unavailable enrichment, optional/missing vendor/version data            | Treat absent enrichment as unknown/not enriched, not as proof that no vulnerability exists; do not invent severity or vulnerability status |
| `GET /api/scan/report`                                                                                                                                | 401/403/404/429/5xx, non-PDF response                                                                      | Show download failure; do not save an error JSON/text response with a PDF filename                                                         |
| `GET /api/events` (SSE)                                                                                                                               | disconnect, reconnect, malformed event, stale/out-of-order event                                           | Recover the stream and ignore invalid events without corrupting current scan state                                                         |

These are recommendations for the frontend's negative-path suite, not claims that the corresponding failures were observed against Render.

## Scope exclusions

- No signup test: it creates a persistent user/tenant and is not needed to verify the existing test accounts' login contract.
- No organization, invitation, membership or role mutation.
- No scanner initiation, including `POST /api/scan`.
- No SSE session test in this first live HTTP suite.
- No standalone CVE endpoint contract until one exists in the active backend router or the live host DTO is captured.
