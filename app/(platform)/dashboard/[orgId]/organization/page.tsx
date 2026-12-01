import type { InvitationDTO, MemberDTO, OrganizationDTO } from "@/app/types";
import { InviteMemberForm } from "@/components/(platform)/dashboard/organization/InvitationFormComponent";
import {
  InvitationsTable,
  MembersTable,
} from "@/components/(platform)/dashboard/organization/OrganizationAccessTables";
import { Card, CardContent } from "@/components/ui/card";
import { USER_ROLES, apiUrl } from "@/helpers/dictionary";
import {
  InvitationsResponseSchema,
  MembersResponseSchema,
  OrganizationIdParamSchema,
  OrganizationListResponseSchema,
} from "@/lib/organizations/contracts";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type LoadResult<T> =
  { data: T; hasError: false } | { data: null; hasError: true };

async function getMembers(orgId: number): Promise<LoadResult<MemberDTO[]>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return { data: null, hasError: true };

  try {
    const res = await fetch(
      `${apiUrl}/api/org/members?orgId=${String(orgId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Cookie: `auth_token=${token}`,
        },
        cache: "no-store",
      },
    );
    if (!res.ok) {
      console.error("[ORGANIZATION PAGE] Members request failed:", res.status);
      return { data: null, hasError: true };
    }

    const rawData: unknown = await res.json().catch(() => null);
    const parsed = MembersResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      console.error(
        "[ORGANIZATION PAGE] Invalid members response DTO:",
        parsed.error.issues,
      );
      return { data: null, hasError: true };
    }

    return { data: parsed.data.members, hasError: false };
  } catch (error) {
    console.error("[ORGANIZATION PAGE] Failed to load members:", error);
    return { data: null, hasError: true };
  }
}

async function getInvitations(
  orgId: number,
): Promise<LoadResult<InvitationDTO[]>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return { data: null, hasError: true };

  try {
    const res = await fetch(
      `${apiUrl}/api/org/invite/list?orgId=${String(orgId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Cookie: `auth_token=${token}`,
        },
        cache: "no-store",
      },
    );
    if (!res.ok) {
      console.error(
        "[ORGANIZATION PAGE] Invitations request failed:",
        res.status,
      );
      return { data: null, hasError: true };
    }

    const rawData: unknown = await res.json().catch(() => null);
    const parsed = InvitationsResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      console.error(
        "[ORGANIZATION PAGE] Invalid invitations response DTO:",
        parsed.error.issues,
      );
      return { data: null, hasError: true };
    }

    return { data: parsed.data.invites, hasError: false };
  } catch (error) {
    console.error("[ORGANIZATION PAGE] Failed to load invitations:", error);
    return { data: null, hasError: true };
  }
}

async function getUserOrganizations(): Promise<LoadResult<OrganizationDTO[]>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return { data: null, hasError: true };

  try {
    const res = await fetch(`${apiUrl}/api/my-organizations`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(
        "[ORGANIZATION PAGE] Organization request failed:",
        res.status,
      );
      return { data: null, hasError: true };
    }

    const rawData: unknown = await res.json().catch(() => null);
    const parsed = OrganizationListResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      console.error(
        "[ORGANIZATION PAGE] Invalid organization response DTO:",
        parsed.error.issues,
      );
      return { data: null, hasError: true };
    }

    return { data: parsed.data.data, hasError: false };
  } catch (error) {
    console.error("[ORGANIZATION PAGE] Failed to load organizations:", error);
    return { data: null, hasError: true };
  }
}

async function OrganizationMembersTable({
  selectedId,
}: {
  selectedId: number;
}) {
  const result = await getMembers(selectedId);

  if (result.hasError) {
    return (
      <Card className="border border-rose-200 bg-rose-50/50 shadow-sm rounded-2xl text-slate-700 font-sans mb-6">
        <CardContent
          role="alert"
          className="text-center py-8 text-rose-700 font-sans text-xs"
        >
          Unable to load organization members. The service response could not be
          validated.
        </CardContent>
      </Card>
    );
  }

  if (result.data.length === 0) {
    return (
      <Card className="border border-slate-200/80 bg-white shadow-sm rounded-2xl text-slate-700 font-sans mb-6">
        <CardContent className="text-center py-8 text-slate-400 font-sans text-xs">
          No members are registered in this organization.
        </CardContent>
      </Card>
    );
  }

  return <MembersTable members={result.data} selectedId={selectedId} />;
}

async function ListInvitations({ selectedId }: { selectedId: number }) {
  const result = await getInvitations(selectedId);

  if (result.hasError) {
    return (
      <Card className="border border-rose-200 bg-rose-50/50 shadow-sm rounded-2xl text-slate-700 font-sans mb-6">
        <CardContent
          role="alert"
          className="text-center py-8 text-rose-700 font-sans text-xs"
        >
          Unable to load pending invitations. The service response could not be
          validated.
        </CardContent>
      </Card>
    );
  }

  const invitations = result.data;

  if (invitations.length === 0) {
    return null;
  }

  return <InvitationsTable invitations={invitations} selectedId={selectedId} />;
}

export default async function OrganizationDetailsView({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const parsedOrgId = OrganizationIdParamSchema.safeParse(orgId);

  if (!parsedOrgId.success) {
    redirect("/dashboard");
  }
  const selectedId = parsedOrgId.data;

  const organizationsResult = await getUserOrganizations();
  if (organizationsResult.hasError) {
    return (
      <div
        role="alert"
        className="flex min-h-[300px] w-full items-center justify-center p-8 text-center text-sm text-rose-700"
      >
        Unable to load organization details. The service response could not be
        validated.
      </div>
    );
  }

  const activeOrg = organizationsResult.data.find(
    (org) => org.organization_id === selectedId,
  );

  if (activeOrg?.granted_role !== USER_ROLES.INTERNAL_OWNER) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col gap-6 p-6 font-sans">
      <OrganizationMembersTable selectedId={selectedId} />
      <InviteMemberForm orgId={selectedId} />
      <ListInvitations selectedId={selectedId} />
    </div>
  );
}
