'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { USER_ROLES } from '@/helpers/dictionary';
import type { InvitableRole } from '@/lib/organizations/contracts';
import {
    InvitableRoleSchema,
    InviteMemberRequestSchema,
    InviteMemberResponseSchema,
    getOrganizationErrorMessage,
} from '@/lib/organizations/contracts';
import { UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';

async function sendInvitation(orgId: number, email: string, role: InvitableRole): Promise<string> {
    const parsedRequest = InviteMemberRequestSchema.safeParse({ orgId, email, role });
    if (!parsedRequest.success) {
        throw new Error(parsedRequest.error.issues[0]?.message ?? "Invalid invitation details");
    }

    const response = await fetch("/api/organization/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedRequest.data),
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(getOrganizationErrorMessage(data, "Invitation could not be sent."));
    }

    const parsedResponse = InviteMemberResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
        throw new Error("The invitation service returned an invalid response.");
    }
    return parsedResponse.data.message;
}

function InviteFormFields({
    email,
    role,
    loading,
    onSubmit,
    onEmailChange,
    onRoleChange,
}: {
    email: string;
    role: InvitableRole;
    loading: boolean;
    onSubmit: (event: React.SyntheticEvent<HTMLFormElement>) => void;
    onEmailChange: (value: string) => void;
    onRoleChange: (value: string) => void;
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="flex flex-col md:flex-row gap-3 items-center"
        >
            <Input
                type="email"
                placeholder="colleague@company.com"
                value={email}
                onChange={(event) => {
                    onEmailChange(event.target.value);
                }}
                required
                className="w-full md:flex-1 h-10 rounded-xl border-slate-200 bg-white text-slate-700 text-xs shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 font-sans"
            />

            <select
                value={role}
                onChange={(event) => {
                    onRoleChange(event.target.value);
                }}
                className="w-full md:w-48 h-10 border border-slate-200 rounded-xl px-3 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 font-sans shadow-xs cursor-pointer font-medium"
            >
                <option value={USER_ROLES.EXTERNAL_AUDITOR}>MSSP Auditor</option>
                <option value={USER_ROLES.VIEWER}>Viewer</option>
            </select>

            <Button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto px-6 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-all cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 font-sans shrink-0"
            >
                {loading ? "Sending..." : "Send Invite"}
            </Button>
        </form>
    );
}

export function InviteMemberForm({ orgId }: { orgId: number }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<InvitableRole>(USER_ROLES.EXTERNAL_AUDITOR);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>): void => {
        void submitInvitation(event);
    };

    const submitInvitation = async (e: React.SyntheticEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        if (!email || !orgId) return;

        setLoading(true);

        try {
            const message = await sendInvitation(orgId, email, role);
            toast.success(message);
            setEmail("");
            router.refresh();
        } catch (err: unknown) {
            const message = err instanceof Error && err.message.length > 0
                ? err.message
                : "Network error";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="border border-slate-200/80 bg-white shadow-sm rounded-2xl text-slate-700 font-sans mb-6 w-full">
            <CardHeader className="pt-5 px-6 pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700 font-sans flex items-center gap-2">
                    <UserPlus className="size-4 text-blue-600" />
                    Invite Member or External Auditor
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 font-sans mt-0.5">
                    Grant read-only audit visibility or operational scan permissions via email invitation.
                </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-3">
                <InviteFormFields
                    email={email}
                    role={role}
                    loading={loading}
                    onSubmit={handleSubmit}
                    onEmailChange={setEmail}
                    onRoleChange={(value) => {
                        const parsedRole = InvitableRoleSchema.safeParse(value);
                        if (parsedRole.success) setRole(parsedRole.data);
                    }}
                />
            </CardContent>
        </Card>
    );
}