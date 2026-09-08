'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export function InviteMemberForm({ orgId }: { orgId: number }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("external_auditor");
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
                toast.error(data.message || data.error || "Falló el envío de la invitación");
                return;
            }

            toast.success("Invitación enviada por correo correctamente.");
            setEmail("");
            router.refresh(); // Revalida los Server Components de la página para listar la nueva invitación
        } catch (err: any) {
            toast.error(err.message || "Error de red");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 border rounded-md mb-6 bg-card">
            <h3 className="font-semibold text-sm">Invitar nuevo miembro / Auditor</h3>
            <div className="flex gap-2">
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
                    className="border rounded-md px-3 text-sm bg-background"
                >
                    <option value="external_auditor">MSSP Auditor</option>
                    <option value="viewer">Viewer</option>
                </select>
                <Button type="submit" disabled={loading}>
                    {loading ? "Enviando..." : "Invitar"}
                </Button>
            </div>
        </form>
    );
}