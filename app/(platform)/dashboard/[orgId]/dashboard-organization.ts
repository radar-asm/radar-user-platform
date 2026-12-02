import type { MyOrganizationScan, OrganizationDTO } from "@/app/types";
import { OrganizationIdParamSchema } from "@/lib/organizations/contracts";
import { notFound, redirect } from "next/navigation";

export function redirectToDefaultDashboard(
  organizations: OrganizationDTO[],
  auditorScans: MyOrganizationScan[],
): void {
  const firstOrganization = organizations[0];
  if (firstOrganization) {
    redirect(`/dashboard/${String(firstOrganization.organization_id)}`);
  }

  const lastAuditorScan = auditorScans[auditorScans.length - 1];
  if (lastAuditorScan) {
    redirect(`/dashboard/${String(lastAuditorScan.organizationId)}`);
  }
}

export function getDashboardOrganization(
  orgId: string,
  organizations: OrganizationDTO[],
  auditorScans: MyOrganizationScan[],
  isAuditor: boolean,
) {
  const parsedOrgId = OrganizationIdParamSchema.safeParse(orgId);
  if (!parsedOrgId.success) notFound();
  const organizationId = parsedOrgId.data;
  const currentOrganization = organizations.find(
    (organization) => organization.organization_id === organizationId,
  );
  const auditorMatch =
    isAuditor && !currentOrganization
      ? auditorScans.find((scan) => scan.organizationId === organizationId)
      : undefined;

  if (!currentOrganization && !auditorMatch) notFound();

  return { organizationId, currentOrganization, auditorMatch };
}
