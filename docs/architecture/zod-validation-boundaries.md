# Zod validation scope and boundary audit

## Audit metadata

- Repository: `radar-asm/radar-user-platform`
- Audited revision: `e47da63163909447ec13052dc860bb75fc36f107`
- Base branch at audit time: `dev`
- Previous change set: PR #55, merged into `dev`
- Audit scope: frontend repository only. No application code was changed as part of this audit.

This document describes the runtime validation that exists in this repository, the paths where it is currently applied, and the important trust boundaries that still do not use Zod. It does not make claims about validation inside the separate RADAR API/backend repository.

## Executive summary

Zod is installed and used, but it is not yet the application's general API-boundary validation layer.

The current integration has three main areas:

1. **Browser form validation** for login and signup through React Hook Form and `zodResolver`.
2. **Scanner data normalization and validation** for host assets, scan summaries, nested HTTP intelligence, ports and vulnerability records.
3. **Scanner transport contracts** for initial scan props, the current-active-scan response, scan-start responses and individual SSE messages.

The scanner path is the most complete runtime integration. The largest remaining gaps are on the server side: Next.js route handlers accept request JSON without parsing it, most proxy responses are returned without validating their shape, and several server components assign upstream JSON directly to TypeScript DTO types. Organization membership and mutation flows are especially important because those values drive access-management UI.

The presence of a TypeScript interface, a return type such as `Promise<OrganizationDTO[]>`, an `as SomeDTO` assertion, or an array check does not validate the runtime shape of an HTTP response.

Zod should be introduced incrementally at actual trust boundaries. This audit does not recommend converting every internal object or every TypeScript type into a schema.

## 1. Existing Zod integration

The dependency is a runtime dependency in `package.json` (`zod: ^4.4.3`). The direct imports and their responsibilities are concentrated in the following modules.

| Module | Current schemas / functions | Actual role |
|---|---|---|
| `lib/utils.ts` | `formSchema`, `AuthformSchema` | Browser-side login and signup form constraints. |
| `components/(platform)/dashboard/utils.ts` | `ScanSummarySchema`, `SecurityHeadersSchema`, `HttpIntelSchema`, `OpenPortSchema`, `VulnerabilityRecordSchema`, `AnalysisEvidenceSchema`, `HostAssetSchema`, `parseStreamHost` | Validates and normalizes scanner host data and nested intelligence. |
| `components/(platform)/dashboard/scannerContracts.ts` | `HostIdentitySchema`, `ScanPaginationSchema`, `ScanFilterOptionsSchema`, `InitialHostsSchema`, `CurrentActiveScanResponseSchema`, `ScannerEventSchema`, `ScanStartedPayloadSchema`, `StartScanResponseSchema`, `StartScanErrorSchema`, `parseScannerSseMessage` | Validates scanner-specific HTTP and SSE contracts. |
| `components/(platform)/dashboard/scannerEventState.ts` | Uses scanner schemas | Validates the event-specific payload for scan start and safely parses a completion summary while applying state transitions. |
| `components/(platform)/dashboard/useScanner.tsx` | Consumes scanner schemas | Applies the schemas at the browser scanner hook's input, fetch-response and SSE-message boundaries. |

### 1.1 Browser forms

- `formSchema` in `lib/utils.ts` validates email and password for login.
- `AuthformSchema` validates email, password, tenant type and conditional company name for signup.
- `components/(marketing)/auth/AuthForm.tsx` and `components/(marketing)/singup/signup.tsx` connect those schemas with React Hook Form through `zodResolver`.

This is useful for user feedback and preventing ordinary invalid submissions. It is not server-side request validation. A caller can bypass the browser form and send JSON directly to a Next.js route handler.

### 1.2 Host normalization and nested scanner data

`components/(platform)/dashboard/utils.ts` defines the domain schemas for the host view:

- Scan summary totals and the global risk label.
- Security-header flags.
- HTTP intelligence, including attempts and response headers.
- Open ports.
- Vulnerability records and analysis evidence.
- The normalized host asset itself.

`parseStreamHost(value)` is the main normalization entry point. It checks that the input is a record, derives a host from `host` or `target`, normalizes IDs and selected optional fields, builds the HTTP-intelligence representation, and finally calls `HostAssetSchema.parse(...)`.

Some schema fields deliberately supply defaults or normalize nullable/missing values (for example missing `ip`, `priority`, counters, ports, HTTP intelligence, technology stack and vulnerabilities). The parser therefore does more than reject invalid data: it also adapts incomplete/legacy scanner payloads to the frontend representation.

### 1.3 Scanner transport contracts

`scannerContracts.ts` defines the contracts consumed by the scanner hook:

- Initial server-provided scan data: `InitialHostsSchema`.
- Current active scan response: `CurrentActiveScanResponseSchema`.
- SSE event envelope: `ScannerEventSchema`.
- Event payload for `scan:started`: `ScanStartedPayloadSchema`.
- Successful scan-start response: `StartScanResponseSchema`.
- Error response shape used by scan submission: `StartScanErrorSchema`.
- Pagination and filter objects.

The hook applies those schemas as follows:

| Flow | Runtime boundary |
|---|---|
| Server-provided `initialHosts` prop | `InitialHostsSchema.parse(initialHosts)` inside `useAsyncScannerLogic`. |
| `GET /api/scan/current-active` | JSON is first treated as `unknown`, then parsed with `CurrentActiveScanResponseSchema`. |
| `POST /api/scan` error response | `StartScanErrorSchema.safeParse(responseBody)`; an invalid error body falls back to an empty error object. |
| `POST /api/scan` success response | `StartScanResponseSchema.parse(responseBody)`. |
| Each SSE message | `parseScannerSseMessage(event.data)` parses JSON as `unknown`, recognizes the connection handshake, then validates the event envelope. |
| `scan:started` event | `ScanStartedPayloadSchema.parse(payload)` in `transitionScannerEvent`. |
| Completion summary | `ScanSummarySchema.safeParse(...)` in `transitionScannerEvent`. |
| Discovered/updated host | `parseScannerHost`, which checks host identity and then calls the host normalizer. |

The data path is therefore not just type annotation: the scanner hook actually parses unknown runtime values before using them. The server-side SSE route (`app/api/events/route.ts`) is a transparent stream proxy; the message-level validation happens in the browser where individual SSE messages are available.

## 2. Current integration limits

The current schemas are useful, but they do not amount to a strict, exhaustive contract for every scanner event.

### 2.1 Unknown keys are intentionally tolerated

Several scanner schemas use `.passthrough()`, including host identity, initial scan data, the active-scan response, event envelopes and scan-start payloads/responses.

This means known fields are checked while unknown keys are allowed to pass through. That is a compatibility choice, not strict schema enforcement. It is appropriate where the backend may add fields without requiring an immediate frontend release, but it should be understood when relying on a schema as a complete contract.

### 2.2 The SSE event envelope is generic

`ScannerEventSchema` validates:

- A non-empty event name.
- A known status value.
- Optional tenant, user, scan and summary metadata.
- A payload that is a string-keyed record of `unknown` values.

It does **not** define a discriminated union of every supported event name and its exact payload. The event name is any non-empty string. Event-specific validation is applied later for the paths currently handled explicitly: scan start, host discovery/update and completion summary. This is a partial event contract by design, not proof that every event payload is fully validated.

### 2.3 Normalization can hide malformed or missing source values

`parseStreamHost` supplies defaults before the final `HostAssetSchema.parse`. This keeps the display model resilient to incomplete scanner data, but it can also turn absent or malformed optional source values into defaults such as `0`, `null`, an empty array or `"—"`.

That behavior is a compatibility/normalization policy. It should not be confused with proving that the backend supplied a complete source record. Required identity fields are checked separately by `HostIdentitySchema` in `parseScannerHost`.

There is also a small contract distinction worth preserving: scanner identity uses positive numeric IDs, while the lower-level host schema permits numeric IDs represented as numbers or bigints. The scanner entry point validates identity before normalization, so the numeric-string conversion in `parseStreamHost` does not make numeric strings acceptable to that entry point.

## 3. Critical areas where Zod is not currently applied

The priorities below describe the frontend repository's runtime boundaries. They do not imply that the separate backend fails to validate the same data.

### P0 — Next.js route-handler request bodies

The route handlers commonly call `request.json()` and use or forward the result without parsing it through a schema.

Examples:

| Route | Current behavior | Why it matters |
|---|---|---|
| `app/api/login/route.ts` | Reads the body directly and forwards it to the API. | Login request shape is only constrained by the browser form. |
| `app/api/signup/route.ts` | Reads and forwards the body directly. | Signup's browser schema is not repeated at the server boundary. |
| `app/api/scan/route.ts` | POST reads raw JSON, spreads it into `requestBody`, may overwrite `target` from JWT claims, then forwards it. | Scan target and mode are server-side control inputs; a typed browser caller is not a runtime contract. |
| `app/api/organization/add/route.ts` | Reads raw JSON and reads `bodyData.orgId` before forwarding. | Organization ID, email and role are not validated at this boundary. |
| `app/api/organization/update/route.ts` and `app/api/org/member/update/route.ts` | Forward raw member-update JSON. | Role/member identifiers affect access-management operations. |
| `app/api/organization/invites/revoke/route.ts` | Forwards raw revoke JSON and optional query parameter. | The target user and organization values are not shape-checked here. |
| `app/api/organization/validation/route.ts` | Forwards raw validation JSON and maps a query parameter to an upstream parameter. | Domain and verification method are not checked at the server boundary. |

The browser-only schemas in `lib/utils.ts` do not protect these handlers. The route handler is the appropriate place to validate the incoming HTTP contract before using the values or forwarding them.

### P0 — Login response and session-cookie creation

`app/api/login/route.ts` reads the upstream response with `res.json()`, accesses `data.token`, and sets the `auth_token` cookie without first validating the success response shape.

This is a high-priority contract boundary because the response is used to establish the browser session. The frontend form's Zod schema does not validate the API's response. The client later checks that `user` and `token` exist, but that check happens after the route handler has already processed the upstream response and attempted to set the cookie.

A dedicated login-success schema and a separate login-error schema should be considered; the success schema should validate the token and the session/user fields actually consumed by the frontend.

### P0 — Upstream responses in proxy routes

Most proxy handlers parse upstream JSON and pass it through without a response schema. Examples include:

- Scan data in `app/api/scan/route.ts`.
- The active scan response in `app/api/scan/current-active/route.ts`.
- Host detail lookup in `app/api/scanById/route.ts`.
- Organization list and mutation responses in `app/api/organization/route.ts`, `add/route.ts`, `update/route.ts`, `invites/revoke/route.ts`, `token/route.ts` and `validation/route.ts`.
- Authentication and registration responses in `app/api/login/route.ts` and `app/api/signup/route.ts`.

There is one important nuance: the current-active scan response is validated later by `CurrentActiveScanResponseSchema` inside the browser scanner hook. The proxy itself still forwards unvalidated data, but this particular consumer has a downstream validation boundary. The same should not be assumed for every other response.

Response schemas should be specific to each endpoint's success/error envelope. A request schema should not automatically be reused as the response schema.

### P0 — JWT claim shape after cryptographic verification

The dashboard server code verifies the JWT signature with `jose`, but then maps claims into the frontend `User` model using string/number conversions and TypeScript assertions. For example, `app/(platform)/dashboard/page.tsx` constructs `initialUser` from `payload` and casts tenant type, role, status and plan tier.

`app/(platform)/dashboard/[orgId]/page.tsx` similarly reads tenant-type claims. `app/api/scan/route.ts` manually extracts tenant type and organization domain from verified claims.

JWT verification and runtime claim validation are separate concerns: `jwtVerify` establishes signature/claim verification according to its configured options; it does not establish that application-specific claims have the exact types and allowed values expected by the frontend. A schema should validate the relevant application claims **after** cryptographic verification. Zod must not replace JWT signature verification.

### P1 — Server components trusting upstream JSON as DTOs

Several server components declare typed return values but return raw JSON properties without parsing their elements.

Key examples:

- `app/(platform)/dashboard/page.tsx`
  - `getMyOrganizations` accepts either a raw array or `data` array after checking only `Array.isArray`.
  - `getSessionAndAuditorScans` constructs a `User` from JWT claims using assertions and reads auditor scans after only an array check.
- `app/(platform)/dashboard/[orgId]/page.tsx`
  - `getMyOrganizations` and `getAuditorScans` check the outer array but not each `OrganizationDTO` or `MyOrganizationScan`.
  - `getDeltaDashboardData` reads scan, historic-delta and delta-detail responses as JSON and maps fields into `InitialHosts` without validating the full response shapes at the server fetch boundary.
  - Hosts are assigned to a `HostAsset[]` variable based on array detection; that assignment is not runtime validation. The scanner hook later validates initial host props through `InitialHostsSchema`, but that is a downstream client boundary and does not validate the organization/scan records used earlier by the server page.
- `app/(platform)/dashboard/[orgId]/delta-log/page.tsx`
  - Scan, historic and detail responses are parsed as JSON and their contents are passed into presentation components after array/fallback checks, not full DTO validation.

These paths are important because they feed navigation, workspace selection, scan history and dashboard rendering.

### P1 — Organization membership and invitation reads

`app/(platform)/dashboard/[orgId]/organization/page.tsx` loads:

- Members from `/api/org/members`.
- Invitations from `/api/org/invite/list`.
- Organizations from `/api/my-organizations`.

The functions return `MemberDTO[]`, `InvitationDTO[]` and `OrganizationDTO[]`, but their runtime handling is essentially `data.members || []`, `data.invites || []` and `data.data || []`. No Zod schema validates the array elements or role/status enums before the data is rendered and passed to child components.

These contracts should be validated because role and invitation status values directly influence access-management controls and UI decisions.

### P1 — Client organization context

`context/organizationProvider.tsx` fetches `/api/organization`, reads `response.json()`, then assigns `data.data || []` to an `OrganizationDTO[]` state variable.

This is another typed assignment rather than a runtime parse. The resulting records determine the active organization and workspace selector. The provider should consume parsed data, not trust the declared TypeScript type.

### P1 — Organization mutation controls and validation modal

The client-side organization controls do not currently use Zod contracts:

- `InvitationFormComponent.tsx` relies on the HTML email input and `required`, keeps role as a string, and posts the values to the invitation route.
- `UpdateMemberRoleSelect.tsx` casts the select value to `GrantedRole` and sends a payload containing several role/user aliases. The cast is compile-time only.
- `RemoveMemberButton.tsx` sends organization/member identifiers and a token in its request body without a schema at the client or Next.js route boundary.
- `OrgValidationModal.tsx` reads `data.data.verification_token` from the token response and reads the validation response message without validating either response shape.

Client schemas would improve consistency and feedback, but the server route handlers and authoritative backend must still validate these values.

### P1 — Invitation acceptance response

`app/(platform)/dashboard/[orgId]/organization/accept/page.tsx` parses the upstream response with `response.json().catch(() => ({}))` and asserts it as `VerificationResponse`. Only `message` and `error` are read, but the assertion does not verify that either field is a string.

A small response schema is appropriate here. The invitation token itself remains an untrusted URL input and should be validated/handled by the backend acceptance endpoint as well.

### P2 — Query parameters and route identifiers

Several handlers only check whether a query value exists, then forward it:

- `scanId` in `app/api/scan/report/route.ts` and `app/api/scanById/route.ts`.
- `org` in `app/api/organization/token/route.ts`.
- `orgId` in invitation and organization-validation routes.

The server dashboard also converts the `[orgId]` route segment with `Number(orgId)` without first checking that it is a positive safe integer. These values should be parsed at the route/page boundary and normalized before being used to build upstream URLs or compare records. Use `URLSearchParams` for query construction rather than interpolating unvalidated query values into URL strings.

### Special cases that should not be treated as missing Zod work

- **SSE framing/proxy:** `app/api/events/route.ts` forwards a streaming body and does not parse individual events. That is a reasonable proxy responsibility. Validate each decoded message at the EventSource consumer, as `useScanner.tsx` currently does.
- **PDF/report body:** `app/api/scan/report/route.ts` forwards a binary PDF response. Zod is not the right tool to parse the PDF bytes. Validate query parameters and, where required, response metadata such as status and content type instead.
- **Internal UI state and static configuration:** Values created entirely inside the frontend do not automatically need runtime schemas. Apply Zod where data crosses a trust boundary, not to every local state update.

## 4. Recommended order of work

This is a proposed sequence for later implementation PRs, not work performed by this documentation PR.

1. **Server request boundaries:** Define and apply schemas to JSON bodies and relevant query parameters in Next.js route handlers. Start with login/signup, scan creation, organization/member mutations and validation requests. Map validation failures to deliberate 400/422 responses.
2. **Session establishment:** Validate the successful login response before setting the auth cookie. Define the application JWT claim schema and apply it after `jwtVerify`.
3. **Upstream response boundaries:** Add endpoint-specific schemas to the JSON responses returned by proxy routes and consumed by server components. Keep success and error response contracts separate.
4. **Organization and history DTOs:** Validate organization lists, auditor scan records, members, invitations, scan history and delta details before assigning them to typed state/props.
5. **Scanner contract refinement:** Keep the current message-level validation. Extend event-specific payload schemas only when the corresponding event contract is understood and covered by fixtures/tests. Consider a discriminated union for known event types without rejecting legitimate forward-compatible events accidentally.

Implementation should remain incremental. For each boundary, parse the value as `unknown`, use the parsed result for subsequent logic, and avoid casting the raw JSON to a DTO before validation. Prefer deriving a TypeScript type from the schema where that reduces duplicated contract definitions. Keep backend authorization and business-rule validation authoritative; frontend Zod validation is not a replacement for backend validation.

## 5. Existing test coverage and limitations

The frontend test suite added in PR #55 covers scanner contract parsing, host normalization, SSE parsing, scanner state transitions, selected business helpers, and initial hook/context contracts.

It does not currently provide integration coverage for every Next.js API route, every server-side upstream response, or the browser EventSource connection/reconnection lifecycle. There are also no route-level Zod schemas for the unvalidated boundaries described above to test yet.

When those schemas are introduced, add focused tests at the same boundary: valid payload, malformed payload, missing required field, invalid enum/identifier, and relevant compatibility cases. Tests should assert both the parsed output and the HTTP status/error contract where a route handler is involved.

## 6. Scope and non-claims

- This audit is based on the frontend repository at the revision listed above.
- The RADAR API/backend repository was not inspected as part of this PR. No conclusion is made about whether backend endpoints validate their own request bodies, persisted records, scanner events or third-party enrichment payloads.
- The frontend receives scanner, organization, authentication and historical data through the configured RADAR API and the JWT cookie. This audit identifies where the frontend validates those values; it does not identify or audit every upstream provider that may have contributed to a backend field.
- No runtime schema, route behavior, TypeScript type, dependency, test or application behavior is changed by this document.
