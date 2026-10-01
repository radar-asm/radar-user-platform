import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { GrantedRole, InvitationDTO, InvitationStatus, MemberDTO, OrganizationDTO } from '@/app/types';
import { RemoveMemberButton } from './RemoveMemberButton';
import { InviteMemberForm } from './InvitationFormComponent';
import { UpdateMemberRoleSelect } from './UpdateMemberRoleSelect';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiUrl } from '@/helpers/api';

const getRoleBadge = (role: GrantedRole) => {
    switch (role) {
        case "internal_owner":
            return <Badge variant="default">Owner</Badge>;
        case "external_auditor":
            return <Badge variant="secondary">MSSP Auditor</Badge>;
        default:
            return <Badge variant="outline">{role}</Badge>;
    }
};

const formatDate = (isoString: string | null) => {
    if (!isoString) return "-";

    try {
        return new Date(isoString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return isoString;
    }
};

const getStatusBadge = (status: InvitationStatus | null) => {
    if (!status) return <Badge variant="outline">-</Badge>;

    switch (status) {
        case "PENDING":
            return <Badge variant="outline" className="border-yellow-500 text-yellow-500">Pending</Badge>;
        case "ACCEPTED":
            return <Badge variant="default" className="bg-green-600">Accepted</Badge>;
        case "EXPIRED":
            return <Badge variant="destructive">Expired</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
};

async function getMembers(orgId: number): Promise<MemberDTO[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    try {
        const baseUrl = apiUrl;
        const res = await fetch(`${baseUrl}/api/org/members?orgId=${orgId}`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json();

        console.log("[ORGANIZATION MEMBERS:]", data)
        return data.members || [];
    } catch {
        return [];
    }
}

async function getInvitations(orgId: number): Promise<InvitationDTO[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    try {
        const baseUrl = apiUrl;

        console.log(baseUrl + "/api/org/invite/list?orgId=" + orgId)
        const res = await fetch(`${baseUrl}/api/org/invite/list?orgId=${orgId}`, {

            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json();
        console.log("[ORGANIZATION INVITATIONS:]", data)
        return data.invites || [];
    } catch {
        return [];
    }
}

async function getUserOrganizations(): Promise<OrganizationDTO[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    try {
        const baseUrl = apiUrl;
        const res = await fetch(`${baseUrl}/api/my-organizations`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });
        console.log(res)
        if (!res.ok) return [];
        const data = await res.json();
        console.log("[USER ORGANIZATION:]", data)
        return data.data || [];
    } catch {
        return [];
    }
}

async function OrganizationMembersTable({ selectedId }: { selectedId: number }) {
    const members = await getMembers(selectedId);

    if (members.length === 0) {
        return (
            <div className="text-center py-6 text-muted-foreground border rounded-md">
                No members are registered in this organization.
            </div>
        );
    }
    console.log({ members })
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Change Rol</TableHead>
                        <TableHead>Invited by</TableHead>
                        <TableHead>Joined At</TableHead>

                    </TableRow>
                </TableHeader>
                <TableBody>
                    {members.map((member) => (
                        <TableRow key={member.userId}>
                            <TableCell className="font-medium">{member.email}</TableCell>
                            <TableCell>
                                <UpdateMemberRoleSelect
                                    orgId={selectedId}
                                    memberId={member.userId}
                                    currentRole={member.grantedRole}
                                />
                            </TableCell>
                            <TableCell className="text-muted-foreground">{member.invitedByEmail ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(member.joinedAt)}</TableCell>

                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

async function ListInvitations({ selectedId }: { selectedId: number }) {
    const invitations = await getInvitations(selectedId);

    if (invitations.length === 0) {
        return (
            <div className="text-center py-6 text-muted-foreground border rounded-md">
                No pending invitations.
            </div>
        );
    }
    console.log(invitations)
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Send</TableHead>
                        <TableHead>Expire At</TableHead>
                        <TableHead>Cancel</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {invitations.map((invite) => (
                        <TableRow key={invite.id}>
                            <TableCell className="font-medium">{invite.email}</TableCell>
                            <TableCell>{getRoleBadge(invite.role)}</TableCell>
                            <TableCell>{getStatusBadge(invite.status)}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(invite.created_at)}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(invite.expires_at)}</TableCell>
                            <TableCell>
                                <RemoveMemberButton orgId={selectedId} targetUserId={invite.tenant_id} token={invite.token} />
                            </TableCell>

                        </TableRow>

                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

export default async function OrganizationDetailsView({
    searchParams,
}: {
    searchParams: Promise<{ orgId?: string }>;
}) {
    const resolvedSearchParams = await searchParams;
    const selectedId = resolvedSearchParams.orgId ? parseInt(resolvedSearchParams.orgId) : null;

    if (!selectedId) {
        redirect('/dashboard');
    }
    const userOrganizations = await getUserOrganizations();
    const activeOrg = userOrganizations.find((org) => org.organization_id === selectedId);

    if (!activeOrg || activeOrg.granted_role !== "internal_owner") {
        redirect('/dashboard');
    }

    return (
        <div className="flex flex-col gap-4">
            <span className="font-bold text-sm">Members</span>
            <OrganizationMembersTable selectedId={selectedId} />

            <span className="font-bold text-sm">Invitation Form</span>
            <InviteMemberForm orgId={selectedId} />

            <span className="font-bold text-sm">Pending Invitations</span>
            <ListInvitations selectedId={selectedId} />
        </div>
    );
}
