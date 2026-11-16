'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { USER_ROLES } from '@/helpers/dictionary';
import { UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';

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
        } catch (err: unknown) {
            if (err instanceof Error && err.message) {
                toast.error(err.message)
            }
            toast.error("Network error");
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
                <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 items-center">
                    <Input
                        type="email"
                        placeholder="colleague@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full md:flex-1 h-10 rounded-xl border-slate-200 bg-white text-slate-700 text-xs shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 font-sans"
                    />

                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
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
            </CardContent>
        </Card>
    );
}