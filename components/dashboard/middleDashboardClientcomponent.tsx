"use client";

import { MiddleDashboardPanelProps } from "@/app/types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { useAuth } from "@/context/AuthContext";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { startScanAction } from "@/app/actions";
import { Button } from "../ui/button";
import { useOrganization } from "@/context/organizationProvider";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ShieldAlert } from "lucide-react";
import { TENANT_TYPES } from '@/helpers/dictionary';

export function MiddleDashboardPanelClientComponent({
    onStartScan,
    loading,
}: MiddleDashboardPanelProps) {
    const { user } = useAuth();
    const isMsspAuditor = user?.tenant_type === TENANT_TYPES.MSSP_AUDITOR

    const [inputTarget, setInputTarget] = useState("");
    const [activeTab, setActiveTab] = useState<"assigned" | "external">("assigned");

    const { organizations, activeOrg, setActiveOrgId } = useOrganization();
    const router = useRouter();

    async function handleExecuteScan(target: string | undefined, isOsintMode: boolean) {
        if (!target || loading) return;

        const res = await startScanAction();
        if (!res.authorized) {
            console.warn("Invalid session. Redirecting...");
            router.push("/login");
            return;
        }

        await onStartScan(target, isOsintMode);
    }

    return (
        <Card className="bg-black border-zinc-800 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)] font-mono">

            <CardContent className="space-y-4 pt-4">
                {isMsspAuditor ? (
                    <Tabs
                        value={activeTab}
                        onValueChange={(val) => setActiveTab(val as "assigned" | "external")}
                        className="w-full"
                    >
                        <TabsList className="grid w-full grid-cols-2 bg-zinc-950 border border-zinc-800 rounded-none p-0.5">
                            <TabsTrigger
                                value="assigned"
                                className="text-xs font-mono rounded-none cursor-pointer text-zinc-400 data-[state=active]:bg-zinc-900 data-[state=active]:text-emerald-400 uppercase tracking-wider"
                            >
                                Assigned Orgs
                            </TabsTrigger>
                            <TabsTrigger
                                value="external"
                                className="text-xs font-mono rounded-none cursor-pointer text-zinc-400 data-[state=active]:bg-zinc-900 data-[state=active]:text-emerald-400 uppercase tracking-wider"
                            >
                                External Target
                            </TabsTrigger>
                        </TabsList>

                        {/* TAB 1: ASSIGNED ORGANIZATIONS (Auditor) */}
                        <TabsContent value="assigned" className="space-y-3 mt-4">
                            {organizations.length === 0 ? (
                                <>
                                    <Input
                                        placeholder="No assigned organizations found"
                                        disabled
                                        className="font-mono text-xs bg-zinc-950 border-zinc-800 text-zinc-600 rounded-none h-9"
                                    />
                                    <Button
                                        type="button"
                                        disabled
                                        className="w-full bg-zinc-900 text-zinc-600 font-bold font-mono rounded-none uppercase text-xs h-9 cursor-not-allowed border border-zinc-800"
                                    >
                                        &gt; OSINT SCAN
                                    </Button>

                                    <Button
                                        type="button"
                                        disabled
                                        className="w-full bg-zinc-900 text-zinc-600 font-bold font-mono rounded-none uppercase text-xs h-9 cursor-not-allowed border border-zinc-800"
                                    >
                                        &gt; DEEP SCAN
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Select
                                        value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
                                        onValueChange={(val) => setActiveOrgId(Number(val))}
                                    >
                                        <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 text-white font-mono text-xs rounded-none h-9 focus:ring-emerald-500 focus:border-emerald-500">
                                            <SelectValue placeholder="Select assigned organization..." />
                                        </SelectTrigger>
                                        <SelectContent className="bg-black border-zinc-800 text-white font-mono text-xs rounded-none">
                                            {organizations.map((org) => (
                                                <SelectItem
                                                    key={org.organization_id}
                                                    value={String(org.organization_id)}
                                                    className="rounded-none focus:bg-zinc-900 focus:text-emerald-400"
                                                >
                                                    {org.root_domain}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button
                                        type="button"
                                        onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), true)}
                                        disabled={loading || !activeOrg}
                                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono rounded-none uppercase text-xs h-9 transition-colors disabled:bg-zinc-900 disabled:text-zinc-600 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                                    >
                                        {loading ? "> INITIALIZING OSINT..." : "> OSINT SCAN"}
                                    </Button>

                                    <Button
                                        type="button"
                                        onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
                                        disabled={loading || !activeOrg || !activeOrg.verified}
                                        className="w-full bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-400 border border-emerald-500/40 font-bold font-mono rounded-none uppercase text-xs h-9 transition-colors disabled:bg-zinc-900/50 disabled:border-zinc-800 disabled:text-zinc-600"
                                    >
                                        {loading ? "> EXECUTING DEEP PROBE..." : "> DEEP SCAN"}
                                    </Button>
                                </>
                            )}
                        </TabsContent>

                        {/* TAB 2: EXTERNAL TARGET */}
                        <TabsContent value="external" className="space-y-3 mt-4">
                            <Input
                                type="text"
                                placeholder="eg. target-domain.com"
                                value={inputTarget}
                                onChange={(e) => setInputTarget(e.target.value)}
                                disabled={loading}
                                className="font-mono text-xs bg-zinc-950 border-zinc-800 text-white rounded-none h-9 focus-visible:ring-emerald-500 focus-visible:border-emerald-500 placeholder:text-zinc-700"
                            />

                            <Button
                                type="button"
                                onClick={() => void handleExecuteScan(inputTarget.trim(), true)}
                                disabled={loading || !inputTarget.trim()}
                                className="w-full bg-emerald-500 cursor-pointer hover:bg-emerald-400 text-black font-bold font-mono rounded-none uppercase text-xs h-9 transition-colors disabled:bg-zinc-900 disabled:text-zinc-600 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                            >
                                {loading ? "> INITIALIZING OSINT..." : "> OSINT SCAN"}
                            </Button>

                            <Button
                                type="button"
                                disabled={true}
                                title="Deep scan requires verified technical ownership"
                                className="w-full bg-zinc-950  cursor-pointer  text-zinc-600 border border-zinc-900 cursor-not-allowed font-bold font-mono rounded-none uppercase text-xs h-9 flex items-center justify-center gap-1.5"
                            >
                                <ShieldAlert className="w-3.5 h-3.5 text-zinc-600" />
                                DEEP SCAN (VERIFICATION REQUIRED)
                            </Button>
                        </TabsContent>
                    </Tabs>
                ) : (
                    /* STANDARD VIEW FOR CLIENTS / INTERNAL OWNERS */
                    <div className="space-y-3">
                        <Select
                            value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
                            onValueChange={(val) => setActiveOrgId(Number(val))}
                        >
                            <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 text-white font-mono text-xs rounded-none h-9 focus:ring-emerald-500 focus:border-emerald-500">
                                <SelectValue placeholder="Select Organization" />
                            </SelectTrigger>
                            <SelectContent className="bg-black border-zinc-800 text-white font-mono text-xs rounded-none">
                                {organizations.map((org) => (
                                    <SelectItem
                                        key={org.organization_id}
                                        value={String(org.organization_id)}
                                        className="rounded-none focus:bg-zinc-900 focus:text-emerald-400"
                                    >
                                        {org.root_domain}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button
                            type="button"
                            onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), true)}
                            disabled={loading || !activeOrg}
                            className="w-full cursor-pointer  bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono rounded-none uppercase text-xs h-9 transition-colors disabled:bg-zinc-900 disabled:text-zinc-600 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                        >
                            {loading ? "> INITIALIZING OSINT..." : "> OSINT SCAN"}
                        </Button>

                        <Button
                            type="button"
                            onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
                            disabled={loading || !activeOrg || !activeOrg.verified}
                            className="w-full cursor-pointer  bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-400 border border-emerald-500/40 font-bold font-mono rounded-none uppercase text-xs h-9 transition-colors disabled:bg-zinc-900/50 disabled:border-zinc-800 disabled:text-zinc-600"
                        >
                            {loading ? "> EXECUTING DEEP PROBE..." : "> DEEP SCAN"}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}