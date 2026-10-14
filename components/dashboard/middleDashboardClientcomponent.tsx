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

export function MiddleDashboardPanelClientComponent({
    onStartScan,
    loading,
}: MiddleDashboardPanelProps) {
    const { user } = useAuth();
    const isMsspAuditor = user?.tenant_type === "mssp_auditor";

    const [inputTarget, setInputTarget] = useState("");
    const [activeTab, setActiveTab] = useState<"assigned" | "external">("assigned");

    const { organizations, activeOrg, setActiveOrgId } = useOrganization();
    const router = useRouter();

    async function handleExecuteScan(target: string | undefined, isOsintMode: boolean) {
        if (!target || loading) return;

        const res = await startScanAction();
        if (!res.authorized) {
            console.warn("Sesión inválida. Redirigiendo...");
            router.push("/login");
            return;
        }

        await onStartScan(target, isOsintMode);
    }

    return (
        <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    SCAN INITIATION
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {isMsspAuditor ? (
                    <Tabs
                        value={activeTab}
                        onValueChange={(val) => setActiveTab(val as "assigned" | "external")}
                        className="w-full"
                    >
                        <TabsList className="grid w-full grid-cols-2 bg-zinc-950 border border-zinc-800">
                            <TabsTrigger
                                value="assigned"
                                className="text-xs font-mono cursor-pointer text-zinc-400 data-active:bg-zinc-800 data-active:text-white"
                            >
                                Assigned Orgs
                            </TabsTrigger>
                            <TabsTrigger
                                value="external"
                                className="text-xs font-mono cursor-pointer text-zinc-400 data-active:bg-zinc-800 data-active:text-white"
                            >
                                External Target
                            </TabsTrigger>
                        </TabsList>

                        {/* TAB 1: ORGANIZACIONES ASIGNADAS (Auditor) */}
                        <TabsContent value="assigned" className="space-y-3 mt-0">
                            {organizations.length === 0 ?
                                <>
                                    <Input placeholder="You dont have assigned organization" disabled />
                                    <Button
                                        type="button"
                                        disabled
                                        className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                                    >
                                        OSINT SCAN
                                    </Button>

                                    <Button
                                        type="button"
                                        disabled
                                        className="w-full bg-amber-500 font-bold text-black hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500"
                                    >
                                        DEEP SCAN
                                    </Button> </> :
                                <>
                                    <Select
                                        value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
                                        onValueChange={(val) => setActiveOrgId(Number(val))}
                                    >
                                        <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 text-white font-mono text-xs">
                                            <SelectValue placeholder="Select assigned organization..." />
                                        </SelectTrigger>
                                        <SelectContent className="bg-zinc-900 border-zinc-800 text-white font-mono text-xs">
                                            {organizations.map((org) => (
                                                <SelectItem
                                                    key={org.organization_id}
                                                    value={String(org.organization_id)}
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
                                        className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                                    >
                                        {loading ? "SCANNING TARGET..." : "OSINT SCAN"}
                                    </Button>

                                    <Button
                                        type="button"
                                        onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
                                        // Deep scan solo permitido si hay org activa y si esta verificada
                                        disabled={loading || !activeOrg || !activeOrg.verified}
                                        className="w-full bg-amber-500 font-bold text-black hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500"
                                    >
                                        {loading ? "DEEP SCANNING..." : "DEEP SCAN"}
                                    </Button>
                                </>}
                        </TabsContent>

                        {/* TAB 2: OBJETIVO EXTERNO / LIBRE */}
                        <TabsContent value="external" className="space-y-3 mt-0">
                            <Input
                                type="text"
                                placeholder="eg. target-domain.com"
                                value={inputTarget}
                                onChange={(e) => setInputTarget(e.target.value)}
                                disabled={loading}
                                className="font-mono text-xs bg-zinc-950 border-zinc-800 text-white"
                            />

                            <Button
                                type="button"
                                onClick={() => void handleExecuteScan(inputTarget.trim(), true)}
                                disabled={loading || !inputTarget.trim()}
                                className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                            >
                                {loading ? "SCANNING TARGET..." : "OSINT SCAN"}
                            </Button>

                            {/* Bloqueado intencionalmente para targets no verificados */}
                            <Button
                                type="button"
                                disabled={true}
                                title="Deep scan requires verified technical ownership"
                                className="w-full bg-zinc-800 text-zinc-500 cursor-not-allowed font-bold"
                            >
                                DEEP SCAN (DISABLED)
                            </Button>
                        </TabsContent>
                    </Tabs>
                ) : (
                    /* VISTA ESTÁNDAR PARA CLIENTES / INTERNAL OWNERS */
                    <div className="space-y-4">
                        <Select
                            value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
                            onValueChange={(val) => setActiveOrgId(Number(val))}
                        >
                            <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 text-white font-mono text-xs">
                                <SelectValue placeholder="Select Organization" />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border-zinc-800 text-white font-mono text-xs">
                                {organizations.map((org) => (
                                    <SelectItem
                                        key={org.organization_id}
                                        value={String(org.organization_id)}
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
                            className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
                        >
                            {loading ? "SCANNING TARGET..." : "OSINT SCAN"}
                        </Button>

                        <Button
                            type="button"
                            onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
                            disabled={loading || !activeOrg || !activeOrg.verified}
                            className="w-full bg-amber-500 font-bold text-black hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500"
                        >
                            {loading ? "DEEP SCANNING..." : "DEEP SCAN"}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
