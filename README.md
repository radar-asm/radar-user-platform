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

### 5. Server-side scan filters

Move scan filtering to the server as the source of truth.

Current frontend behavior is hybrid: include/exclude selections are held in client state; paginated requests append them to the `/api/scan` query; the frontend also filters loaded records locally, and the non-paginated path filters entirely in the client.

Follow-ups:

- Trace the full request path through the frontend route/proxy and API endpoint to establish which filters are actually applied server-side today.
- Make include/exclude filters part of the server query contract and apply them before pagination, counts, and result aggregation.
- Keep the client responsible for filter selection and URL/query serialization, not for deciding which records belong in the result set.
- Remove duplicate client-side filtering once server behavior is equivalent and verified.
- Ensure pagination totals, page boundaries, empty states, and displayed result counts reflect the filtered server-side dataset.
- Preserve consistent include/exclude semantics across ASN, HTTP status, ports, and web technologies.
- Add tests for combined filters, include/exclude conflicts, pagination, and empty results.

### 6. Rework Flat View and IP-centric asset exploration

Flat View is useful because it lets operators inspect hosts grouped by IP and spot outliers—for example, one domain returning an unusual HTTP status while the other domains on the same IP behave consistently. Preserve that analytical use case, but reduce the amount of interaction needed to inspect the domains behind an IP.

The current grouped-by-IP interaction requires selecting an IP to inspect its associated domains. This becomes cumbersome when an IP hosts many subdomains or services.

Desired direction: an **IP-centric topology explorer**, using the “solar system” mental model:

- Each IP address is a primary node (the “sun”).
- Domains, subdomains, and observed services associated with that IP are child nodes (the “planets”).
- An IP may have one child or many; the visualization must handle both without giving every single-child IP the same visual weight as a high-cardinality IP.
- Show useful information and counts at the IP level so users can compare IPs without opening each one.
- Make associated domains/services discoverable inline or through progressive expansion, rather than hiding the entire relationship behind repeated clicks.
- Highlight outliers and differences within an IP group, such as unusual HTTP status codes, ports, or server observations.
- Preserve a compact table/list representation for scanning and filtering; use a graph/radial view to inspect a selected IP or a manageable subset, not necessarily every IP in the entire scan at once.
- Support search, include/exclude filters, sorting, and navigation from an IP or child node to the corresponding asset details.

Possible information architecture to explore:

1. **Overview:** a compact inventory of IP groups, with domain/service counts and indicators for notable differences.
2. **Expanded IP group:** show its domains, subdomains, and services inline, with anomalous observations visually marked.
3. **Topology detail:** an optional radial or graph visualization for one selected IP/group, with progressive expansion for large groups.

The graph must remain useful when most IPs have a single associated domain and a small number of IPs have many. Avoid a global force-directed graph that turns hundreds of mostly isolated IP groups into a large, low-information “solar system” field.

The orchestrator roadmap already calls out high-cardinality graph relationships and recommends grouping, clustering, filtering, progressive expansion, and detail-on-demand. The frontend implementation should follow that direction and define its own interaction and visual hierarchy.
