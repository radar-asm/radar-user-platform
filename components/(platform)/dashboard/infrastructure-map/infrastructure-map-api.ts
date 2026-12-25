import {
  InfrastructureMapResponseSchema,
  type InfrastructureMapQuery,
  type InfrastructureMapResponse,
} from "./infrastructure-map-contracts";

export function createInfrastructureMapSearchParams(
  query: InfrastructureMapQuery,
): URLSearchParams {
  const params = new URLSearchParams({
    orgId: String(query.organizationId),
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  if (query.filters.country) params.set("country", query.filters.country);
  if (query.filters.asn) params.set("asn", query.filters.asn);
  if (query.filters.server) params.set("server", query.filters.server);
  return params;
}

export async function fetchInfrastructureMap(
  query: InfrastructureMapQuery,
  signal: AbortSignal,
): Promise<InfrastructureMapResponse> {
  const params = createInfrastructureMapSearchParams(query);
  const response = await fetch(
    `/api/organization/infrastructure-map?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
      signal,
    },
  );
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error("Unable to load infrastructure intelligence.");
  }
  const parsed = InfrastructureMapResponseSchema.safeParse(body);
  if (!parsed.success) {
    console.error(
      "[Infrastructure Map] Response validation failed:",
      parsed.error.issues,
    );
    throw new Error("The infrastructure map response is invalid.");
  }
  return parsed.data;
}
