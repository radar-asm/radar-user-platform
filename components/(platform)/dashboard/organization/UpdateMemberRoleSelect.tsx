'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import type { GrantedRole } from '@/lib/organizations/contracts';
import {
    GrantedRoleSchema,
    MemberRoleUpdateRequestSchema,
    MemberRoleUpdateResponseSchema,
    getOrganizationErrorMessage,
} from '@/lib/organizations/contracts';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const ROLE_OPTIONS: GrantedRole[] = [
    'internal_owner',
    'external_auditor',
    'viewer',
    'banned',
];

interface UpdateMemberRoleSelectProps {
    orgId: number;
    memberId: number;
    currentRole: GrantedRole;
}

const roleLabels: Record<GrantedRole, string> = {
    internal_owner: 'Owner',
    external_auditor: 'MSSP Auditor',
    viewer: 'Viewer',
    banned: 'Banned',
};

async function requestMemberRoleUpdate(
    orgId: number,
    memberId: number,
    role: GrantedRole,
): Promise<void> {
    const parsedPayload = MemberRoleUpdateRequestSchema.safeParse({
        orgId,
        targetUserId: memberId,
        newRole: role,
    });
    if (!parsedPayload.success) {
        throw new Error("Invalid member role update details.");
    }

    const response = await fetch("/api/organization/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(parsedPayload.data),
    });
    const responseData: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(getOrganizationErrorMessage(responseData, "No se pudo actualizar el rol"));
    }

    const parsedResponse = MemberRoleUpdateResponseSchema.safeParse(responseData);
    if (!parsedResponse.success) {
        throw new Error("The organization service returned an invalid role update response.");
    }
}

export function UpdateMemberRoleSelect({
    orgId,
    memberId,
    currentRole,
}: UpdateMemberRoleSelectProps) {
    const router = useRouter();
    const [selectedRole, setSelectedRole] = useState<GrantedRole>(currentRole);
    const [loading, setLoading] = useState(false);

    const handleRoleChange = async (value: string): Promise<void> => {
        const parsedRole = GrantedRoleSchema.safeParse(value);
        if (!parsedRole.success) {
            toast.error("Invalid organization role.");
            return;
        }
        const nextRole = parsedRole.data;
        if (nextRole === selectedRole || loading) return;

        const previousRole = selectedRole;
        setSelectedRole(nextRole);
        setLoading(true);

        try {
            await requestMemberRoleUpdate(orgId, memberId, nextRole);
            toast.success('Rol actualizado correctamente');
            router.refresh();
        } catch (error: unknown) {
            setSelectedRole(previousRole);
            const message = error instanceof Error ? error.message : 'Error al actualizar el rol';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Select
            value={selectedRole}
            onValueChange={(value) => {
                void handleRoleChange(value);
            }}
            disabled={loading}
        >
            <SelectTrigger className="w-[150px] h-9 rounded-xl border-slate-200 bg-white text-slate-700 font-sans text-xs shadow-xs focus:ring-blue-600 focus:border-blue-600 cursor-pointer font-medium">
                <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-slate-200 text-slate-700 rounded-2xl shadow-xl font-sans text-xs">
                {ROLE_OPTIONS.map((role) => (
                    <SelectItem
                        key={role}
                        value={role}
                        className="rounded-lg focus:bg-blue-50 focus:text-blue-700 cursor-pointer font-medium py-2"
                    >
                        {roleLabels[role]}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}