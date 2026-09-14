// components/organization/RemoveMemberButton.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface RemoveMemberButtonProps {
    orgId: number;
    targetUserId: number;
}

export function RemoveMemberButton({ orgId, targetUserId }: RemoveMemberButtonProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRemove = async () => {
        if (!confirm("Are you sure you want to remove this user from the organization?")) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/organization/invites/revoke`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orgId, targetUserId }),
            });

            if (res.ok) {
                toast.success("Member removed successfully");
                router.refresh(); // Revalida las Server Components sin recargar la página completa
            } else {
                const data = await res.json();
                toast.error(data.error || "The user could not be removed");
            }
        } catch (err) {
            toast.error("Network error while removing the member");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            disabled={loading}
            title="Remove member"
        >
            <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
    );
}