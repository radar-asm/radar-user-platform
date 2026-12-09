# E2E view tests (Playwright)

Browser tests for the dashboard views. They run against a frontend that is already running, connected to a local Radar API.

## Setup (once)

```bash
bun install
bunx playwright install chromium
```

## Run

1. Start the self-host stack (API and PostgreSQL) and a frontend. By default the tests use `http://localhost:3001`; set `E2E_BASE_URL` to change it.
2. Create the test users in that stack:
   - an `internal_owner` of an organization with at least one scan (organization `1`);
   - a second organization without scans (organization `2`);
   - a `viewer` user (any new signup).
3. Run:

```bash
E2E_OWNER_EMAIL=... E2E_OWNER_PASSWORD=... \
E2E_VIEWER_EMAIL=... E2E_VIEWER_PASSWORD=... \
bun run test:e2e
```

Tests whose credentials are missing are skipped. Add `--headed` to watch the browser, or open the last report with `bunx playwright show-report`.

| File            | What it checks                                                           |
| --------------- | ------------------------------------------------------------------------ |
| `auth.e2e.ts`   | No session redirects to login; wrong credentials show an error           |
| `owner.e2e.ts`  | The owner sees every platform view and none shows an error state         |
| `delta.e2e.ts`  | The delta log shows "No scan data yet" for an organization without scans |
| `viewer.e2e.ts` | A viewer does not see Team & Access and cannot open the members page     |
