import type {
  GrantedRole,
  InvitationDTO,
  InvitationStatus,
  MemberDTO,
} from "@/app/types";
import { Badge } from "@/components/ui/badge";
import { RemoveMemberButton } from "@/components/(platform)/dashboard/organization/RemoveMemberButton";
import { UpdateMemberRoleSelect } from "@/components/(platform)/dashboard/organization/UpdateMemberRoleSelect";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { USER_ROLES } from "@/helpers/dictionary";
import { Clock, Users } from "lucide-react";

function formatDate(isoString: string | null): string {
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
}

function getRoleBadge(role: GrantedRole) {
  switch (role) {
    case USER_ROLES.INTERNAL_OWNER:
      return (
        <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          Owner
        </Badge>
      );
    case USER_ROLES.EXTERNAL_AUDITOR:
      return (
        <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          MSSP Auditor
        </Badge>
      );
    default:
      return (
        <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          {role}
        </Badge>
      );
  }
}

function getStatusBadge(status: InvitationStatus | null) {
  if (!status) {
    return (
      <Badge className="bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg">
        -
      </Badge>
    );
  }

  switch (status) {
    case "PENDING":
      return (
        <Badge className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          Pending
        </Badge>
      );
    case "ACCEPTED":
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          Accepted
        </Badge>
      );
    case "EXPIRED":
      return (
        <Badge className="bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          Expired
        </Badge>
      );
    default:
      return (
        <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold font-sans px-2.5 py-0.5 rounded-lg shadow-2xs">
          {status}
        </Badge>
      );
  }
}

export function MembersTable({
  members,
  selectedId,
}: {
  members: MemberDTO[];
  selectedId: number;
}) {
  return (
    <Card className="border border-slate-200/80 bg-white shadow-sm rounded-2xl text-slate-700 font-sans mb-6 overflow-hidden">
      <CardHeader className="pt-5 px-6 pb-3 border-b border-slate-100 bg-slate-50/50">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700 font-sans flex items-center gap-2">
          <Users className="size-4 text-blue-600" />
          Active Workspace Members
        </CardTitle>
        <CardDescription className="text-xs text-slate-500 font-sans mt-0.5">
          Manage internal security leads and external MSSP auditors with access
          to this organization.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-200 bg-slate-50/80 hover:bg-transparent">
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                User
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Access Role
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Invited By
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Joined Date
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {members.map((member) => (
              <TableRow
                key={member.userId}
                className="border-slate-100 hover:bg-slate-50/50"
              >
                <TableCell className="font-sans text-xs font-medium text-slate-800 px-6 py-3.5">
                  {member.email}
                </TableCell>
                <TableCell className="px-6 py-3.5">
                  <UpdateMemberRoleSelect
                    orgId={selectedId}
                    memberId={member.userId}
                    currentRole={member.grantedRole}
                  />
                </TableCell>
                <TableCell className="text-slate-500 font-sans text-xs px-6 py-3.5">
                  {member.invitedByEmail ?? "—"}
                </TableCell>
                <TableCell className="text-slate-500 font-sans text-xs px-6 py-3.5">
                  {formatDate(member.joinedAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function InvitationsTable({
  invitations,
  selectedId,
}: {
  invitations: InvitationDTO[];
  selectedId: number;
}) {
  return (
    <Card className="border border-slate-200/80 bg-white shadow-sm rounded-2xl text-slate-700 font-sans mb-6 overflow-hidden">
      <CardHeader className="pt-5 px-6 pb-3 border-b border-slate-100 bg-slate-50/50">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700 font-sans flex items-center gap-2">
          <Clock className="size-4 text-blue-600" />
          Pending Invitations ({invitations.length})
        </CardTitle>
        <CardDescription className="text-xs text-slate-500 font-sans mt-0.5">
          Review or revoke pending email invites sent to external collaborators.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-200 bg-slate-50/80 hover:bg-transparent">
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Email
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Role
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Status
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Sent
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6">
                Expires At
              </TableHead>
              <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-6 text-right">
                Revoke
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {invitations.map((invite) => (
              <TableRow
                key={invite.id}
                className="border-slate-100 hover:bg-slate-50/50"
              >
                <TableCell className="font-sans text-xs font-medium text-slate-800 px-6 py-3.5">
                  {invite.email}
                </TableCell>
                <TableCell className="px-6 py-3.5">
                  {getRoleBadge(invite.role)}
                </TableCell>
                <TableCell className="px-6 py-3.5">
                  {getStatusBadge(invite.status)}
                </TableCell>
                <TableCell className="text-slate-500 font-sans text-xs px-6 py-3.5">
                  {formatDate(invite.created_at)}
                </TableCell>
                <TableCell className="text-slate-500 font-sans text-xs px-6 py-3.5">
                  {formatDate(invite.expires_at)}
                </TableCell>
                <TableCell className="px-6 py-3.5 text-right">
                  <RemoveMemberButton
                    orgId={selectedId}
                    targetUserId={invite.tenant_id}
                    token={invite.token}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
