import {
  ActionableFindingsResponseSchema,
  type ActionableFindingsResponse,
} from "./actionableFindingsContracts";

export type ActionableFindingsCollection = "ports" | "changes";

export interface ActionableFindingsPages {
  ports: number;
  changes: number;
}

export interface ActionableFindingsQuery {
  key: string;
  organizationId: number;
  pages: ActionableFindingsPages;
}

export function createActionableFindingsSearchParams(
  query: Pick<ActionableFindingsQuery, "organizationId" | "pages">,
): URLSearchParams {
  return new URLSearchParams({
    orgId: String(query.organizationId),
    portsPage: String(query.pages.ports),
    changesPage: String(query.pages.changes),
    pageSize: "10",
  });
}

export async function fetchActionableFindings(
  query: ActionableFindingsQuery,
  signal: AbortSignal,
): Promise<ActionableFindingsResponse> {
  const searchParams = createActionableFindingsSearchParams(query);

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
