'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface RemoveMemberButtonProps {
    orgId: number;
    targetUserId: number;
    token: string;
}

export function RemoveMemberButton({ orgId, targetUserId, token }: RemoveMemberButtonProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRemove = async () => {
        if (!confirm("Are you sure you want to remove this user from the organization?")) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/organization/invites/revoke`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orgId, targetUserId, token }),
            });

            if (res.ok) {
                toast.success("Member removed successfully");
                router.refresh();
            } else {
                const data = await res.json();
                toast.error(data.message || "The user could not be removed");
            }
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
            onClick={handleRemove}
            disabled={loading}
            title="Remove member"
            className="h-8 w-8 rounded-xl border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all shadow-xs cursor-pointer"
        >
            <Trash2 className="h-4 w-4" />
        </Button>
    );
}