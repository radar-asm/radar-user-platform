'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { USER_ROLES } from '@/helpers/dictionary';

export function InviteMemberForm({ orgId }: { orgId: number }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<string>(USER_ROLES.EXTERNAL_AUDITOR);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !orgId) return;

        setLoading(true);

        try {
            const res = await fetch("/api/organization/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orgId,
                    email,
                    role,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.message || data.error || "Invitation could not be sent");
                return;
            }

            toast.success("Invitation email sent successfully.");
            setEmail("");
            router.refresh();
        } catch (err: any) {

            toast.error(err?.message || "Network error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 border rounded-none mb-6 bg-card w-full">
            <h3 className="font-semibold text-sm">Invite New Member / Auditor</h3>
            <div className="md:flex gap-2 ">
                <Input
                    type="email"
                    placeholder="email@auditor.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="max-w-sm"
                />
                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="border rounded-none px-3 text-sm bg-background h-8 w-1/2 md:w-50"
                >
                    <option value={USER_ROLES.EXTERNAL_AUDITOR}>MSSP Auditor</option>
                    <option value={USER_ROLES.VIEWER}>Viewer</option>
                </select>
                <Button type="submit" disabled={loading} className='w-1/2 md:w-30'>
                    {loading ? "Sending..." : "Invite"}
                </Button>
            </div>
        </form>
    );
}
