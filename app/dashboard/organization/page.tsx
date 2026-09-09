import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { GrantedRole, InvitationDTO, InvitationStatus, MemberDTO, OrganizationDTO } from '@/app/types';
import { RemoveMemberButton } from './RemoveMemberButton';
import { InviteMemberForm } from './InvitationFormComponent';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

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
        return new Date(isoString).toLocaleDateString("es-AR", {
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
            return <Badge variant="outline" className="border-yellow-500 text-yellow-500">Pendiente</Badge>;
        case "ACCEPTED":
            return <Badge variant="default" className="bg-green-600">Aceptada</Badge>;
        case "EXPIRED":
            return <Badge variant="destructive">Expirada</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
};

// Validar el rol del usuario para la organización seleccionada
async function getUserOrgRole(orgId: number): Promise<GrantedRole | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) return null;

    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/organization`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });

        if (!res.ok) return null;

        const data = await res.json();
        const orgs: OrganizationDTO[] = data.data || [];
        const currentOrg = orgs.find((org) => org.organization_id === orgId);

        return currentOrg?.granted_role || null;
    } catch {
        return null;
    }
}

// Fetchers ejecutados directo en el servidor
async function getMembers(orgId: number): Promise<MemberDTO[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/organization/members?orgId=${orgId}`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data.members || [];
    } catch {
        return [];
    }
}

async function getInvitations(orgId: number): Promise<InvitationDTO[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/organization/invites?orgId=${orgId}`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                Cookie: `auth_token=${token}`,
            },
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data.invites || [];
    } catch {
        return [];
    }
}

// Sub-componentes de servidor
async function OrganizationMembersTable({ selectedId }: { selectedId: number }) {
    const members = await getMembers(selectedId);

    if (members.length === 0) {
        return (
            <div className="text-center py-6 text-muted-foreground border rounded-md">
                No hay miembros registrados en esta organización.
            </div>
        );
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Usuario</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Invitado por</TableHead>
                        <TableHead>Fecha de Ingreso</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {members.map((member) => (
                        <TableRow key={member.userId}>
                            <TableCell className="font-medium">{member.email}</TableCell>
                            <TableCell>{getRoleBadge(member.grantedRole)}</TableCell>
                            <TableCell className="text-muted-foreground">{member.invitedByEmail ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(member.joinedAt)}</TableCell>
                            <TableCell className="text-right">
                                {member.grantedRole !== "internal_owner" && (
                                    <RemoveMemberButton orgId={selectedId} targetUserId={member.userId} />
                                )}
                            </TableCell>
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
                No hay invitaciones pendientes.
            </div>
        );
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Enviada</TableHead>
                        <TableHead>Expira</TableHead>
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
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

// Componente Principal Server-First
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

    // Guardrail en el servidor: Verificar si el usuario es Owner
    const role = await getUserOrgRole(selectedId);

    if (role !== "internal_owner") {
        redirect('/dashboard');
    }

    return (
        <div className="flex flex-col gap-4">
            <span className="font-bold text-sm">Miembros</span>
            <OrganizationMembersTable selectedId={selectedId} />

            <span className="font-bold text-sm">Formulario de Invitación</span>
            <InviteMemberForm orgId={selectedId} />

            <span className="font-bold text-sm">Invitaciones Pendientes</span>
            <ListInvitations selectedId={selectedId} />
        </div>
    );
}