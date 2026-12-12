import type {
  MemberDTO
} from "@/app/types";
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
import { Users } from "lucide-react";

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

