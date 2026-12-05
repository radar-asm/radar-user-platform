import type { OrganizationDTO } from "@/app/types";
import { OrganizationIdParamSchema } from "@/lib/organizations/contracts";
import { notFound, redirect } from "next/navigation";

export function redirectToDefaultDashboard(
  organizations: OrganizationDTO[],
): void {
  const firstOrganization = organizations[0];
  if (firstOrganization) {
    redirect(`/dashboard/${String(firstOrganization.organization_id)}`);
  }
}

export function getDashboardOrganization(
  orgId: string,
  organizations: OrganizationDTO[],
) {
  const parsedOrgId = OrganizationIdParamSchema.safeParse(orgId);
  if (!parsedOrgId.success) notFound();
  const organizationId = parsedOrgId.data;
  const currentOrganization = organizations.find(
    (organization) => organization.organization_id === organizationId,
  );
  if (!currentOrganization) notFound();

  return { organizationId, currentOrganization };
}
