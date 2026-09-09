"use client"
import { MiddleDashboardPanelProps } from '@/app/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useAuth } from '@/context/AuthContext';
import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import { startScanAction } from '@/app/actions';
import { Button } from '../ui/button';
import { useOrganization } from '@/context/organizationProvider';

export function MiddleDashboardPanelClientComponent({
    onStartScan,
    loading,
}: MiddleDashboardPanelProps) {
    const { user } = useAuth();
    const isMsspAuditor = user?.tenant_type === "mssp_auditor";
    const [inputTarget, setInputTarget] = useState("");
    const { organizations, activeOrg } = useOrganization();
    const router = useRouter();

    async function startScan(isOsintMode: boolean) {
        const target = isMsspAuditor ? inputTarget.trim() : organizations[0]?.root_domain.trim();
        if (!target || loading) return;

        const res = await startScanAction();
        if (!res.authorized) {
            console.warn("Sesión inválida. Redirigiendo...");
            router.push("/login");
            return;
        }

        await onStartScan(target, isOsintMode);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        await startScan(true);
    }
    return (<Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                SCAN INITIATION
            </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            {isMsspAuditor ?
                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        type="text"
                        placeholder="eg. nmap.org"
                        value={inputTarget}
                        onChange={(e) => setInputTarget(e.target.value)}
                        disabled={loading}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-zinc-700 disabled:opacity-50"
                    />
                    <Button
                        type="submit"
                        disabled={loading || !inputTarget ? true : false}
                        className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                    >
                        {loading ? "SCANNING TARGET..." : "START SURFACE SCAN"}
                    </Button>
                    <Button
                        type="button"
                        onClick={() => void startScan(false)}
                        disabled={loading || !inputTarget ? true : false}
                        className="w-full bg-amber-500 font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                    >
                        {loading ? "SDEEP SCANNING..." : "DEEP SCAN THIS COMPANY"}
                    </Button>
                </form>
                :
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                    >
                        {loading ? "SCANNING TARGET..." : "SURFACE SCAN MY COMPANY"}
                    </Button>
                    <Button
                        type="button"
                        onClick={() => void startScan(false)}
                        disabled={loading || !inputTarget ? true : false}
                        className="w-full bg-amber-500 font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                    >
                        {loading ? "DEEP SCANNING..." : "DEEP SCAN MY COMPANY"}
                    </Button>
                </form>
            }
        </CardContent>
    </Card>)
}