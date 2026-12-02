# RADAR Frontend

RADAR is an attack-surface intelligence platform. This repository contains the web application used to access the platform, navigate organization workspaces, launch scans, inspect discovered hosts, and review historical changes.

Repository: `radar-asm/radar-user-platform`

## 1. Application context

The frontend is a Next.js application built with the App Router. It contains both public/marketing pages and the authenticated platform interface.

At a high level, the frontend has three responsibilities:

- Render the RADAR web experience and its platform workflows.
- Manage client-side interaction and UI state (authentication context, selected organization, scan state and streamed host updates).
- Communicate with the RADAR API. Browser-facing Next.js route handlers proxy selected requests and attach the authentication cookie as a Bearer token when forwarding requests.

The scanner, scan orchestration, persistence and authoritative security/risk analysis belong to the backend. The frontend consumes and presents API data; do not move backend responsibilities into UI components.

## 2. Technology

Versions and dependencies are taken from `package.json`:

- Bun lockfile and package manager workflow (`bun.lock`).
- Next.js `16.2.6`, App Router.
- React and React DOM `19.2.4`.
- TypeScript `^5`, configured with strict checking and additional strict compiler options.
- Tailwind CSS `^4`, PostCSS.
- Radix UI primitives and locally maintained UI components under `components/ui`.
- shadcn tooling/configuration (`components.json`).
- Lucide React icons.
- Zod for runtime parsing/normalization of streamed host payloads.
- Recharts, TanStack Table/Virtual, React Hook Form, and other dependencies listed in `package.json`.

The project uses the `@/*` TypeScript path alias, mapped to the repository root.

## 3. Getting started

### Requirements

- Bun installed.
- Access to the repository.
- A reachable RADAR API instance.

The repository does not currently include a committed `.env.example`. Configure the environment variables below based on the current source code and your local backend setup.

### Install

```bash
bun install
```

### Environment

| Variable                     | Purpose                                                                                                     | Source/default                                                 |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`        | Base URL used by server-side route handlers and server components to reach the RADAR API.                   | `helpers/dictionary.ts` falls back to `http://localhost:8080`. |
| `NEXT_PUBLIC_CALENDLY_EMAIL` | Calendly account name used by the demo scheduling link.                                                     | `components/ui/action/calendly.tsx` falls back to `EMAIL`.     |
| `JWT_SECRET`                 | Secret used by middleware, server layouts/pages and selected route handlers to verify the `auth_token` JWT. | Read from the environment; no fallback secret is defined.      |

Do not commit real secrets. `JWT_SECRET` must match the secret used to sign tokens accepted by the API. The API URL must point to the backend environment you intend to use.

### Run locally

```bash
bun run dev
```

Next.js prints the local URL when the development server starts (normally `http://localhost:3000`).

### Available package scripts

| Command         | What it runs |
| --------------- | ------------ |
| `bun run dev`   | `next dev`   |
| `bun run build` | `next build` |
| `bun run start` | `next start` |
| `bun run lint`  | ESLint       |

There is no `test`, `typecheck`, or `format` script defined in the current `package.json`. Do not assume a test suite exists or report tests as passing without adding/running an actual test command. TypeScript checking can be invoked directly with `bunx tsc --noEmit`; linting is `bun run lint`.

## 4. Repository structure

The following reflects the current top-level source layout:

```text
app/
  (marketing)/                 Public-facing pages and layouts
  (platform)/                  Authenticated platform pages and layouts
  api/                         Next.js Route Handlers acting as API proxies
  actions.ts                   Server Actions (logout and scan authorization check)
  error.tsx                    Root route error boundary
  globals.css                  Global styles
  layout.tsx                   Root layout, fonts, theme provider and toaster
  types.ts                     Shared application/domain TypeScript types

components/
  (marketing)/                 Marketing and authentication UI
  (platform)/                  Dashboard, scan, organization and delta UI
  ui/                          Reusable UI primitives and composed UI elements

context/
  AuthContext.tsx               Client authentication/user context
  organizationProvider.tsx      Organization selection and organization state
  ScannerProvider.tsx           Scan state and scanner actions

helpers/
  badgeInfo.ts                  HTTP/server/provider badge helpers
  dictionary.ts                 API URL and domain constants
  traficcRoutingResolver.ts     Infrastructure and traffic-routing presentation resolver

hooks/
  use-mobile.ts                 Responsive breakpoint hook

lib/
  api.ts                        Currently empty
  utils.ts                      Shared UI/HTTP status utilities

middleware.ts                   JWT-based route gating
next.config.ts                  Next.js configuration
tailwind.config.js              Tailwind configuration
tsconfig.json                   TypeScript configuration
eslint.config.mjs               ESLint configuration

.agents/skills/                 Agent skills and project-specific development guidance
skills-lock.json                Installed skill source/version lock
```

### App Router organization

- `app/(marketing)` groups public routes such as the home page, about, login, signup, pricing, terms and validation. Parentheses are route groups and do not appear in the URL.
- `app/(platform)` contains the authenticated dashboard experience. Its layout wraps the platform subtree in the application providers and the dashboard shell.
- `app/api` contains Next.js Route Handlers. These are server-side endpoints called by the browser and, in turn, forward requests to the RADAR API.
- The main dashboard is organization-scoped: `/dashboard/[orgId]`. Its delta history view is `/dashboard/[orgId]/delta-log`.
- Other organization-scoped routes include invitation, organization management and platform pricing pages. See the actual route files before changing route behavior.

## 5. Application composition and state

### Root layout

`app/layout.tsx` defines document metadata, Geist fonts, global CSS, a `next-themes` provider forced to light mode, and the Sonner toaster.

### Platform layout

`app/(platform)/layout.tsx` is a Server Component. It reads the `auth_token` cookie, verifies the JWT with `jose`, maps selected JWT claims into the initial `User`, and fetches assigned organization scans for MSSP auditors. It then composes the client providers in this order:

1. `AuthProvider`
2. `OrganizationProvider`
3. `ScannerProvider`
4. `DashboardClientLayout`

The order matters: `OrganizationProvider` consumes authentication context, and `ScannerProvider` consumes organization context.

### AuthContext

File: `context/AuthContext.tsx`

- Receives `initialUser` from the platform server layout.
- Exposes `user`, `login`, `logout`, `isLoading`, `isCompanyInternal` and `isMssp` through `useAuth()`.
- Derives tenant flags from `TENANT_TYPES`.
- The current provider initializes `isLoading` as `false`; it does not implement a loading lifecycle.

### OrganizationProvider

File: `context/organizationProvider.tsx`

- Loads the user's organization list from the same-origin `/api/organization` route when an authenticated user with an email is available.
- Reads the active organization ID from the dynamic `orgId` route parameter. The URL is the source of truth for selection.
- Exposes `organizations`, `activeOrg`, `setActiveOrgId`, `refreshOrganizations`, `isLoading`, auditor scan assignments, and organization-validation modal state/actions through `useOrganization()`.
- Changing the selected organization navigates to the corresponding organization-scoped dashboard URL.

### ScannerProvider

File: `context/ScannerProvider.tsx`

- Owns the initial scan data and `hasStartedScan` flag.
- Exposes the streamed `hosts`, `loading`, `startScan` and `hydrateInitialHosts` through `useScanner()`.
- Delegates scan execution and event handling to `useAsyncScannerLogic` in `components/(platform)/dashboard/useScanner.tsx`.
- Passes organization-validation requests to `OrganizationProvider`.

### Custom hooks

| Hook                   | Location                                         | Responsibility                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useAuth`              | `context/AuthContext.tsx`                        | Reads authentication/user context; throws when used outside its provider.                                                                                                                   |
| `useOrganization`      | `context/organizationProvider.tsx`               | Reads organization selection, list and validation context; throws outside its provider.                                                                                                     |
| `useScanner`           | `context/ScannerProvider.tsx`                    | Reads scan state/actions; throws outside its provider.                                                                                                                                      |
| `useAsyncScannerLogic` | `components/(platform)/dashboard/useScanner.tsx` | Submits scans, updates streamed host state, and consumes the finalized `ScanSummary` event. Dashboard card metrics are calculated by the backend, not derived from the paginated host list. |
| `useIsMobile`          | `hooks/use-mobile.ts`                            | Uses `useSyncExternalStore` and `matchMedia` for the 768px mobile breakpoint.                                                                                                               |

Framework hooks such as `useParams`, `usePathname`, `useRouter`, `useSearchParams`, `useEffect`, `useMemo` and `useCallback` are also used throughout the application. Search their call sites when changing navigation or state behavior.

## 6. Authentication and route protection

The browser session is represented by the `auth_token` cookie.

- `app/api/login/route.ts` forwards credentials to the backend `/api/user/login` endpoint and, on success, sets `auth_token` as an HTTP-only cookie (secure in production, SameSite=Lax, path `/`, seven-day max age).
- The login response also returns the user and token in its JSON body; client code should not treat the HTTP-only cookie as readable JavaScript state.
- `middleware.ts` verifies the cookie with `jose`. It redirects authenticated visitors away from login/signup and redirects unauthenticated visitors away from paths beginning with `/dashboard` or `/admin`.
- Platform server components independently read and verify the cookie to initialize user context and fetch protected data.
- `app/actions.ts` exports `logoutAction`, which deletes the cookie and redirects to `/login`.

The middleware is route gating, not a replacement for backend authorization. API access control and organization/tenant ownership must remain enforced by the backend. When changing authentication, inspect the login route, middleware, platform layout, relevant API proxy routes and backend contract together.

## 7. API communication

### Base URL

`helpers/dictionary.ts` exports `apiUrl`, sourced from `NEXT_PUBLIC_API_URL` with a local fallback of `http://localhost:8080`.

### Same-origin Route Handlers

The browser commonly calls Next.js routes under `/api/*`. These handlers read the HTTP-only cookie on the server and forward the token to the backend as `Authorization: Bearer <token>` where implemented.

Current route-handler groups include:

| Frontend route           | Method(s) | Backend responsibility / forwarding target                                     |
| ------------------------ | --------- | ------------------------------------------------------------------------------ |
| `/api/login`             | POST      | `/api/user/login`; also sets the session cookie.                               |
| `/api/signup`            | POST      | `/api/user/signup`.                                                            |
| `/api/organization`      | GET       | `/api/my-organizations`.                                                       |
| `/api/organization/add`  | POST      | `/api/org/invite`.                                                             |
| `/api/org/member/update` | POST      | `/api/org/member/update`.                                                      |
| `/api/scan`              | GET, POST | Scan retrieval and scan creation; GET selects `/api/scan` or `/api/scan/last`. |
| `/api/scanById`          | GET       | `/api/scan/host?scanId=...`.                                                   |
| `/api/events`            | GET       | Proxies the backend `/api/events` event stream.                                |
| `/api/homeDelta`         | GET       | `/api/delta/global`.                                                           |

Additional organization, invitation, token, validation, report and scan routes exist under `app/api`. Read the corresponding `route.ts` before using or modifying them. This table is a guide to the principal routes inspected, not an exhaustive API specification.

Some server-rendered pages call the backend directly using `apiUrl` rather than going through a local Route Handler. Examples include dashboard organization lookup and delta-history requests. Do not assume all API traffic passes through `app/api`.

### Important request behavior

- Protected requests generally use the JWT from the cookie as a Bearer token.
- Server-side fetches commonly use `cache: "no-store"` for user- and scan-specific data.
- Route Handlers preserve upstream HTTP status codes in several proxy paths.
- `app/api/scan/route.ts` can replace the requested scan target with the organization domain derived from the verified JWT for the relevant internal tenant types.
- The backend response shapes are not fully centralized in a dedicated API client. Inspect the caller and route handler before changing a response contract.

## 8. Scan streaming (SSE)

The scan UI subscribes to the same-origin `/api/events` endpoint using the browser's `EventSource` API.

Flow:

1. `useAsyncScannerLogic` opens `EventSource("/api/events", { withCredentials: true })`.
2. `app/api/events/route.ts` reads the HTTP-only cookie and proxies the backend `/api/events` response as `text/event-stream`.
3. The hook handles standard messages and the named `radar_event` event.
4. The event payload is parsed and dispatched by its `event` field.
5. `host:discovered` adds a normalized host unless it already exists.
6. `host:updated` updates the matching host.
7. `scan:finished`, `scan:completed`, or a completed status ends the loading state.
8. The EventSource is closed when the hook unmounts. EventSource handles reconnect attempts automatically; a toast is shown when it reaches the CLOSED state before the stream has ended.

Host event normalization is implemented in `components/(platform)/dashboard/utils.ts` with Zod schemas and `parseStreamHost`. Keep streamed payload handling aligned with the backend event contract.

## 9. Main platform areas

### Dashboard

Routes:

- `/dashboard`
- `/dashboard/[orgId]`

The unscoped dashboard page loads the user's organizations and redirects to the first organization when available. The organization-scoped page resolves the requested organization (or an auditor-assigned scan), fetches scan data and delta information server-side, then passes initial data to the client dashboard.

Main UI files:

- `components/(platform)/dashboard/dashboardComponents.tsx`
- `components/(platform)/dashboard/container.tsx`
- `components/(platform)/dashboard/middleDashboardPanel.tsx`
- `components/(platform)/dashboard/auditorMiddleDashboardComponent.tsx`
- `components/(platform)/dashboard/data-table.tsx`
- `components/(platform)/dashboard/utils.ts`

The client container hydrates scanner context with server-provided initial hosts, derives metric cards and filter options, and renders the data table.

### Scan and host presentation

- `components/(platform)/dashboard/useScanner.tsx` handles scan submission and streamed state.
- `components/(platform)/dashboard/utils.ts` defines host, HTTP intelligence and open-port schemas and stream normalization.
- `helpers/badgeInfo.ts` derives HTTP status labels, web technology badges and cloud-provider labels.
- `helpers/traficcRoutingResolver.ts` resolves presentation labels for proxy/CDN and infrastructure type from infrastructure data and a CDN flag.

These helpers are frontend presentation/normalization logic. Do not interpret their labels as a replacement for backend security findings or authoritative risk decisions.

### Delta log

Route: `/dashboard/[orgId]/delta-log`

The server page fetches a scan, historical delta data and per-scan delta details. It renders the history visualization, delta details and host data table. `targetId` is read from the query string to select a scan. The client-side history selector is in `components/(platform)/delta-log/deltaClientcomponent.tsx`.

### Organization and access management

Organization-related routes and UI are located under:

- `app/(platform)/dashboard/[orgId]/organization`
- `app/(platform)/dashboard/[orgId]/invitation`
- `components/(platform)/dashboard/organization`
- `app/api/organization`
- `app/api/org`

The dashboard shell exposes organization selection, team/access navigation for company-internal users, ownership validation UI and logout. Inspect the relevant route and provider before changing these flows.

## 10. UI and styling

- Global styles and Tailwind directives live in `app/globals.css`.
- Tailwind configuration is in `tailwind.config.js`.
- shadcn component configuration is in `components.json`.
- Reusable UI primitives live in `components/ui` (buttons, cards, forms, inputs, selects, sidebar, tables, tabs, dialogs/sheets, tooltips, skeletons, toaster, etc.).
- Product-specific components live under `components/(platform)` and `components/(marketing)`.
- The root theme provider is currently forced to light mode.

Prefer existing UI primitives and established component patterns before adding another implementation. The repository includes agent skills for frontend design, React best practices, composition patterns and a project-specific codebase-first development approach.

## 11. Types and data normalization

- Shared application types are in `app/types.ts`.
- Host asset schemas and stream parsing are in `components/(platform)/dashboard/utils.ts`.
- Tenant types, user roles, user statuses, subscription tiers and the API base URL are defined in `helpers/dictionary.ts`.

When changing API-facing data, inspect both the TypeScript types and the runtime parsing/normalization path. Type declarations alone do not validate external payloads.

## 12. Development guidance for humans and coding agents

Before implementing a change:

1. Read the relevant route/page and its layout.
2. Trace the component tree to the actual UI.
3. Identify the context/provider and custom hooks involved.
4. Trace API calls to either a local Route Handler or a direct server-side backend fetch.
5. Inspect the backend contract before changing request/response assumptions.
6. Reuse existing components, utilities, dependencies and patterns.
7. Keep changes scoped; do not refactor unrelated code.

The project-specific skill `.agents/skills/codebase-first-pragmatic-dev/SKILL.md` is the primary engineering guide for code changes. It requires a codebase audit before editing, strict type safety, reuse of existing code, tenant-aware security, scope discipline and verification before declaring work complete.

Other installed skills under `.agents/skills` cover:

- `frontend-design`
- `vercel-composition-patterns`
- `vercel-react-best-practices`
- `web-design-guidelines`

Read the relevant skill instructions when the task involves UI design, React composition, performance or accessibility. The skill lock is recorded in `skills-lock.json`.

### TypeScript and linting

TypeScript is configured with `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`, `exactOptionalPropertyTypes` and consistent filename casing. Avoid weakening these compiler checks to make a change pass.

Run:

```bash
bun run lint
bunx tsc --noEmit
bun run build
```

There is currently no test script in `package.json`. If tests are added later, document the actual runner and scripts here.

## 13. Known implementation notes

These are observations from the current source, not proposed architecture:

- `lib/api.ts` exists but is empty; it is not currently the shared API client.
- There is no committed `.env.example` in the repository root.
- The package scripts expose development, build, start and lint only; no test or typecheck script is declared.
- API communication is split between Next.js Route Handlers and direct server-side fetches from pages/layouts.
- Some domain presentation metrics are derived in the frontend (for example, `useScannerVulnMetrics`). Backend risk interpretation should not be reimplemented based on these display metrics.
- The current `middleware.ts` protects paths beginning with `/dashboard` and `/admin`; review its matcher and conditions before adding protected routes.
- The frontend contains both company-internal and MSSP-auditor branches. Preserve the distinction when modifying organization selection, dashboard rendering or navigation.

## 14. Useful entry points

| Task                                               | Start here                                                                                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Change root providers, fonts or global theme       | `app/layout.tsx`                                                                                                                    |
| Change authenticated shell or provider composition | `app/(platform)/layout.tsx`                                                                                                         |
| Change login/session behavior                      | `app/api/login/route.ts`, `middleware.ts`, `context/AuthContext.tsx`, `app/actions.ts`                                              |
| Change organization selection                      | `context/organizationProvider.tsx`, `components/(platform)/dashboard/DashboardLayout.tsx`                                           |
| Change scan submission or live updates             | `context/ScannerProvider.tsx`, `components/(platform)/dashboard/useScanner.tsx`, `app/api/events/route.ts`, `app/api/scan/route.ts` |
| Change host payload normalization                  | `components/(platform)/dashboard/utils.ts`, `app/types.ts`                                                                          |
| Change dashboard metrics/table                     | `components/(platform)/dashboard/dashboardComponents.tsx`, `data-table.tsx`, `useScanner.tsx`                                       |
| Change historical delta view                       | `app/(platform)/dashboard/[orgId]/delta-log/page.tsx`, `components/(platform)/delta-log`                                            |
| Change organization/team flows                     | `app/(platform)/dashboard/[orgId]/organization`, `components/(platform)/dashboard/organization`, `app/api/organization`             |
| Change shared UI primitives                        | `components/ui`                                                                                                                     |

---

This README describes the repository as it exists on the current default branch. When code changes alter routes, providers, API contracts, scripts or environment requirements, update the corresponding section.
