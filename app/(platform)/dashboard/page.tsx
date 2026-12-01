import type {
  InitialHosts,
  MyOrganizationScan,
  OrganizationDTO,
  User,
} from "@/app/types";
import { DashboardClientComponent } from "@/components/(platform)/dashboard/container";
import { DashboardClientComponentContainer } from "@/components/(platform)/dashboard/dashboardComponents";
import { TENANT_TYPES, apiUrl } from "@/helpers/dictionary";
import { toSessionUser, verifySessionToken } from "@/lib/auth/session";
import {
  OrganizationListResponseSchema,
  parseMyOrganizationScans,
} from "@/lib/organizations/contracts";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { ReactElement } from "react";
export const dynamic = "force-dynamic";

const EMPTY_HOSTS: InitialHosts = {
  scanId: 0,
  targetRoot: "",
  previousAssetsCount: 0,
  hosts: [],
};

type OrganizationListLoadResult =
  | { organizations: OrganizationDTO[]; hasError: false }
  | { organizations: []; hasError: true };

async function getMyOrganizations(
  token: string | undefined,
): Promise<OrganizationListLoadResult> {
  if (!token) return { organizations: [], hasError: true };

  try {
    const response = await fetch(`${apiUrl}/api/my-organizations`, {
      method: "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error(
        "[DASHBOARD] Failed to fetch organizations:",
        response.status,
      );
      return { organizations: [], hasError: true };
    }

    const rawData: unknown = await response.json().catch(() => null);
    const parsed = OrganizationListResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      console.error(
        "[DASHBOARD] Invalid organization response DTO:",
        parsed.error.issues,
      );
      return { organizations: [], hasError: true };
    }

    return { organizations: parsed.data.data, hasError: false };
  } catch (error) {
    console.error("[DASHBOARD] Error fetching organizations:", error);
    return { organizations: [], hasError: true };
  }
}

// uso esta misma funcion en el layout
const getSessionAndAuditorScans = cache(
  async (): Promise<{
    initialUser: User | null;
    auditorOrganizationScans: MyOrganizationScan[];
  }> => {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return { initialUser: null, auditorOrganizationScans: [] };
    }

    try {
      const claims = await verifySessionToken(token);
      if (!claims) {
        return { initialUser: null, auditorOrganizationScans: [] };
      }

      const initialUser: User = toSessionUser(claims);

      // Si NO es auditor MSSP, no buscamos scans de auditores, pero SÍ devolvemos el initialUser
      if (initialUser.tenant_type !== TENANT_TYPES.MSSP_AUDITOR) {
        return { initialUser, auditorOrganizationScans: [] };
      }

      // Si es auditor, traemos sus targets/scans asignados
      const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (!response.ok) {
        return { initialUser, auditorOrganizationScans: [] };
      }

      const rawScans: unknown = await response.json().catch(() => null);
      const auditorOrganizationScans = parseMyOrganizationScans(rawScans);

      return { initialUser, auditorOrganizationScans };
    } catch (error) {
      console.error("Error verifying session in PlatformLayout:", error);
      return { initialUser: null, auditorOrganizationScans: [] };
    }
  },
);

export default async function DashboardPage(): Promise<ReactElement> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const organizationLoad = await getMyOrganizations(token);
  const { auditorOrganizationScans } = await getSessionAndAuditorScans();

  if (organizationLoad.hasError && auditorOrganizationScans.length === 0) {
    return (
      <DashboardClientComponent>
        <div
          role="alert"
          className="flex min-h-[400px] w-full flex-col items-center justify-center gap-2 p-8 text-center"
        >
          <h2 className="text-lg font-semibold text-rose-600">
            Unable to load organizations
          </h2>
          <p className="text-sm text-slate-500">
            The organization service response could not be validated. Refresh
            the page to retry.
          </p>
        </div>
      </DashboardClientComponent>
    );
  }

  const organizations = organizationLoad.organizations;
  // Redirección inmediata a la primera organización del usuario
  const firstOrgId = organizations[0]?.organization_id;
  const firstAuditorOrgId: number | undefined =
    auditorOrganizationScans[0]?.organizationId;
  const orgId = firstAuditorOrgId ?? firstOrgId;

  if (orgId) {
    redirect(`/dashboard/${String(orgId)}`);
  }

  // Si el usuario no tiene organizaciones, evitamos traer scans sueltos de /api/scan/last
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer initialHosts={EMPTY_HOSTS} />
    </DashboardClientComponent>
  );
}
