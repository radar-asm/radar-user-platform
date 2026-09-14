import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, ShieldCheck, Activity, Globe, Server, ArrowUpRight } from "lucide-react";

export function PublicTelemetrySection({ data }: { data: any }) {
    const { coverage, securityPosture, technology, evolution } = data;

    return (
        <section className="w-full max-w-6xl mx-auto py-12 px-4 space-y-8">


            {/* Hero Metrics: Cobertura */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">MONITORED TARGETS</CardTitle>
                        <Globe className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-white font-mono">{coverage?.totalTargets?.toLocaleString() ?? 0}</div>
                        <p className="text-xs text-zinc-500 mt-1">Unique hosts observed</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">EXECUTED SCANS</CardTitle>
                        <Activity className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-white font-mono">{coverage?.totalScans ?? 0}</div>
                        <p className="text-xs text-zinc-500 mt-1">Completed probes</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">MAPPED IPs</CardTitle>
                        <Server className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-white font-mono">{coverage?.totalIps ?? 0}</div>
                        <p className="text-xs text-zinc-500 mt-1">Associated network nodes</p>
                    </CardContent>
                </Card>
            </div>

            {/* Postura de Seguridad + Puertos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-[#0b0f17] border-zinc-800/80 space-y-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex justify-between items-center">
                            INSECURE HEADERS
                            <ShieldAlert className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-white font-mono">{securityPosture?.insecureHeadersPercentage ?? 0}%</div>
                        <Progress value={securityPosture?.insecureHeadersPercentage ?? 0} className="h-1.5 bg-zinc-800 [&>div]:bg-rose-500" />
                        <p className="text-xs text-zinc-400">{securityPosture?.targetsWithInsecureHeaders ?? 0} targets missing HSTS/CSP/XFO</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0b0f17] border-zinc-800/80 space-y-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex justify-between items-center">
                            CRITICAL PORTS
                            <Server className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-white font-mono">{securityPosture?.criticalPortsPercentage ?? 0}%</div>
                        <Progress value={securityPosture?.criticalPortsPercentage ?? 0} className="h-1.5 bg-zinc-800 [&>div]:bg-amber-500" />
                        <p className="text-xs text-zinc-400">{securityPosture?.targetsWithCriticalPorts ?? 0} targets exposing sensitive services</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0b0f17] border-zinc-800/80 space-y-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex justify-between items-center">
                            NO KNOWN EXPOSURE
                            <ShieldCheck className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-white font-mono">{securityPosture?.targetsWithoutKnownIssues ?? 0}</div>
                        <Progress
                            value={Math.round(((securityPosture?.targetsWithoutKnownIssues ?? 0) / (coverage?.totalTargets || 1)) * 100)}
                            className="h-1.5 bg-zinc-800 [&>div]:bg-emerald-500"
                        />
                        <p className="text-xs text-zinc-400">targets clean under standard checks</p>
                    </CardContent>
                </Card>
            </div>

            {/* Evolución / Deriva de Red */}
            <Card className="bg-[#0b0f17] border-zinc-800/80">
                <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/50 pb-4">
                    <div>
                        <CardTitle className="text-sm font-semibold text-white">Network Drift & Mutations</CardTitle>
                        <p className="text-xs text-zinc-400 mt-0.5">{evolution?.changesDetected ?? 0} state changes detected across the surface</p>
                    </div>
                    <div className="flex gap-2">
                        {evolution?.changeTypes.map((item: any) => (
                            <Badge key={item.type} variant="secondary" className="bg-zinc-900 border border-zinc-700/60 text-zinc-300 text-[11px] font-mono">
                                {item.type ?? 0}: {item.totalChanges ?? 0}
                            </Badge>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="pt-4">
                    <div className="text-xs text-zinc-500 mb-2">Highest variability attributes:</div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {evolution?.mostChangedFields.map((field: any) => (
                            <div key={field.field} className="bg-[#08090a] border border-zinc-800/80 p-3 rounded-lg">
                                <div className="text-zinc-400 text-xs font-mono">{field?.field ?? 0}</div>
                                <div className="text-emerald-400 text-base font-bold font-mono mt-1">+{field?.totalChanges ?? 0}</div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}