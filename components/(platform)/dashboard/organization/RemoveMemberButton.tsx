'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import {
    RevokeInvitationRequestSchema,
    RevokeInvitationResponseSchema,
    getOrganizationErrorMessage,
} from '@/lib/organizations/contracts';
import { toast } from 'sonner';

interface RemoveMemberButtonProps {
    orgId: number;
    targetUserId: number;
    token: string;
}

async function revokeMemberInvitation(
    orgId: number,
    targetUserId: number,
    token: string,
): Promise<string> {
    const parsedRequest = RevokeInvitationRequestSchema.safeParse({ orgId, targetUserId, token });
    if (!parsedRequest.success) {
        throw new Error(parsedRequest.error.issues[0]?.message ?? "Invalid invitation details.");
    }

    const response = await fetch("/api/organization/invites/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedRequest.data),
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(getOrganizationErrorMessage(data, "The invitation could not be revoked."));
    }

    const parsedResponse = RevokeInvitationResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
        throw new Error("The organization service returned an invalid revocation response.");
    }
    return parsedResponse.data.message;
}

export function RemoveMemberButton({ orgId, targetUserId, token }: RemoveMemberButtonProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRemove = async () => {
        if (!confirm("Are you sure you want to remove this user from the organization?")) return;

        setLoading(true);
        try {
            const message = await revokeMemberInvitation(orgId, targetUserId, token);
            toast.success(message);
            router.refresh();
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Network error while removing the member";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="icon"
            onClick={() => {
                void handleRemove();
            }}
            disabled={loading}
            title="Remove member"
            className="h-8 w-8 rounded-xl border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all shadow-xs cursor-pointer"
        >
            <Trash2 className="h-4 w-4" />
        </Button>
    );
}