# Radar Frontend

This is the official frontend repository for **Radar**.

https://github.com/user-attachments/assets/bdac56c2-bb41-4f07-a31e-e7c89a2a81b4

To run Radar, including the scanner and its services, use the [Docker orchestrator](https://github.com/radar-asm/radar), which launches the full stack with Docker Compose.

![Docker Pulls](https://img.shields.io/docker/pulls/chmod351/radar-frontend)
![Docker Image Version](https://img.shields.io/docker/v/chmod351/radar-frontend?sort=semver)
<img src="https://img.shields.io/github/license/Chmod351/radar-service" alt="License">

## env

`NEXT_PUBLIC_API_URL=
RADAR_API_URL=
JWT_SECRET=
NODE_ENV=production
VERCEL=1`

## TEST

```bash
bunx playwright install chromium
E2E_OWNER_EMAIL=... E2E_OWNER_PASSWORD=... \
E2E_VIEWER_EMAIL=... E2E_VIEWER_PASSWORD=... \
bun run test:e2e
```

## Product and UI rework backlog

These are product and design follow-ups, not statements that the underlying backend behavior has already been verified.

### 1. Delta history and change coverage

The current Delta experience appears to expose more than basic page-status changes. The frontend should make useful infrastructure and security changes visible, including:

- CDN presence or provider changes.
- Open-port changes, including ports added or removed.
- HTTP status-code changes.
- Vulnerabilities detected or changes in vulnerability findings.
- Web-server changes.
- Other available host/application fields, such as titles and lifecycle/status information.

The frontend appears to have dynamic support for rendering differing fields. Verify this against the actual API response and persisted delta records before relying on it; frontend flexibility alone does not prove that the backend captures and stores every field.

Planned follow-ups:

- Inspect the delta generation and persistence logic to establish exactly which fields are captured.
- Compare the persisted delta payload with the fields available in scan/host records.
- Expand the comparison window beyond the current last-five-scans model: provide useful views for the last week, month, and year. Define the exact aggregation and comparison behavior during implementation.
- Prioritize security and infrastructure changes over low-value presentation changes such as title-only differences, while retaining lifecycle information where useful.

### 2. Rework the “Host Detected Changes” component

The current component is visually oversized and hides the actual changes behind an extra click.

Desired direction:

- Show the relevant changes directly, without requiring the user to expand the component just to understand what changed.
- Reduce its vertical footprint, especially when many fields change.
- Reconsider the information hierarchy and what should appear alongside the change summary.
- Keep large change sets readable without turning each host into a very tall card.

The final layout and density still need design exploration.

### 3. Recommendations: extract, reuse, and expand

The PDF report already contains a **Recommendations** section. Reuse that existing capability instead of building a separate recommendation system from scratch, then extend it.

Example recommendations currently visible in the report include:

1. Restrict public access to SSH (port 22), using VPN access or IP-based ACLs.
2. Address missing transport-security headers, including HSTS and CSP, on affected endpoints.
3. Enforce encrypted transport by checking TLS redirection and eliminating unnecessary plain-HTTP exposure.

Implementation/research sequence:

1. Inventory what the current PDF Recommendations section detects, how it decides priority, and what data it consumes.
2. Decouple recommendation generation from PDF-specific code and move it into an independent module that can be reused by the application and report.
3. Extend coverage to the most important and critical cases Radar can reliably identify.
4. Document edge cases and detection limitations that remain outside the supported coverage.
5. Explicitly tell users when Radar detects an issue or condition that is outside its assessment scope. State which finding or data point could not be assessed and recommend escalation to their CISO or appropriate security owner.
6. Rework the report presentation so recommendations and supporting evidence are more attractive, readable, and informative.

Recommendations must distinguish confirmed findings from missing data, unsupported checks, and cases that require human validation. Do not present an unassessed condition as safe or as a confirmed vulnerability.

### 4. Report visual redesign

Revisit the report as a complete user-facing deliverable:

- Improve visual hierarchy and consistency.
- Make findings, severity, evidence, and recommendations easier to scan.
- Present limitations and out-of-scope checks explicitly.
- Make the report more visually polished without sacrificing technical detail.
