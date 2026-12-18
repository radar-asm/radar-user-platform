import {
  ActionableFindingsResponseSchema,
  type ActionableFindingsResponse,
} from "./actionableFindingsContracts";

export type ActionableFindingsCollection =
  | "subdomains"
  | "ports"
  | "ips"
  | "changes";

export interface ActionableFindingsPages {
  subdomains: number;
  ports: number;
  ips: number;
  changes: number;
}

export interface ActionableFindingsQuery {
  key: string;
  organizationId: number;
  pages: ActionableFindingsPages;
}

export async function fetchActionableFindings(
  query: ActionableFindingsQuery,
  signal: AbortSignal,
): Promise<ActionableFindingsResponse> {
  const searchParams = new URLSearchParams({
    orgId: String(query.organizationId),
    subdomainsPage: String(query.pages.subdomains),
    portsPage: String(query.pages.ports),
    ipsPage: String(query.pages.ips),
    changesPage: String(query.pages.changes),
    pageSize: "10",
  });

  const response = await fetch(
    `/api/organization/actionable-findings?${searchParams.toString()}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
      signal,
    },
  );
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error("Unable to load actionable findings.");
  }

  const parsed = ActionableFindingsResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error("The actionable findings response is invalid.");
  }

  return parsed.data;
}
