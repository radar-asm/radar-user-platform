"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, ShieldCheck, Activity, Globe, Server } from "lucide-react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    RadialBarChart,
    RadialBar,
    PolarAngleAxis,
} from "recharts";

export function PublicTelemetrySection({ data }: { data: any }) {
    const { coverage, securityPosture, evolution } = data;

    // Mock-data para los sparklines decorativos del Hero (simulan telemetría continua)
    const sparklineData = [
        { v: 40 }, { v: 65 }, { v: 50 }, { v: 80 }, { v: 75 }, { v: 95 }, { v: 100 }
    ];

    // Datos adaptados para el Radial Donut Chart de Seguridad
    const insecureHeadersData = [
        { value: securityPosture?.insecureHeadersPercentage ?? 0, fill: "#ef4444" }
    ];
    const criticalPortsData = [
        { value: securityPosture?.criticalPortsPercentage ?? 0, fill: "#f59e0b" }
    ];

    const cleanPercentage = Math.round(
        ((securityPosture?.targetsWithoutKnownIssues ?? 0) / (coverage?.totalTargets || 1)) * 100
    );
    const cleanTargetsData = [{ value: cleanPercentage, fill: "#10b981" }];

    return (
        <section className="w-full max-w-6xl mx-auto py-12 px-4 space-y-8 font-mono">
            {/* Hero Metrics: Cobertura con Sparklines */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Monitored Targets */}
                <Card className="bg-[#0b0f17] border-zinc-800/80 relative overflow-hidden flex flex-col justify-between">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 z-10">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            MONITORED TARGETS
                        </CardTitle>
                        <Globe className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent className="z-10 pb-0">
                        <div className="text-3xl font-bold text-white">
                            {coverage?.totalTargets?.toLocaleString() ?? 0}
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">Unique hosts observed</p>
                    </CardContent>
                    <div className="h-14 w-full -mb-1 opacity-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={sparklineData}>
                                <defs>
                                    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="v" stroke="#10b981" fill="url(#emeraldGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Executed Scans */}
                <Card className="bg-[#0b0f17] border-zinc-800/80 relative overflow-hidden flex flex-col justify-between">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 z-10">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            EXECUTED SCANS
                        </CardTitle>
                        <Activity className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent className="z-10 pb-0">
                        <div className="text-3xl font-bold text-white">
                            {coverage?.totalScans ?? 0}
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">Completed probes</p>
                    </CardContent>
                    <div className="h-14 w-full -mb-1 opacity-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={sparklineData}>
                                <defs>
                                    <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="v" stroke="#3b82f6" fill="url(#blueGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Mapped IPs */}
                <Card className="bg-[#0b0f17] border-zinc-800/80 relative overflow-hidden flex flex-col justify-between">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 z-10">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            MAPPED IPS
                        </CardTitle>
                        <Server className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent className="z-10 pb-0">
                        <div className="text-3xl font-bold text-white">
                            {coverage?.totalIps ?? 0}
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">Associated network nodes</p>
                    </CardContent>
                    <div className="h-14 w-full -mb-1 opacity-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={sparklineData}>
                                <defs>
                                    <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8} />
                                        <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="v" stroke="#a855f7" fill="url(#purpleGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Postura de Seguridad: Radial / Donut Charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Insecure Headers */}
                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex justify-between items-center">
                            INSECURE HEADERS
                            <ShieldAlert className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-2">
                        <div className="h-32 w-32 relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={10}
                                    data={insecureHeadersData}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                    <RadialBar background={{ fill: "#18181b" }} dataKey="value" cornerRadius={10} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-white">
                                    {securityPosture?.insecureHeadersPercentage ?? 0}%
                                </span>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-400 text-center mt-2">
                            {securityPosture?.targetsWithInsecureHeaders ?? 0} targets missing HSTS/CSP/XFO
                        </p>
                    </CardContent>
                </Card>

                {/* Critical Ports */}
                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex justify-between items-center">
                            CRITICAL PORTS
                            <Server className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-2">
                        <div className="h-32 w-32 relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={10}
                                    data={criticalPortsData}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                    <RadialBar background={{ fill: "#18181b" }} dataKey="value" cornerRadius={10} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-white">
                                    {securityPosture?.criticalPortsPercentage ?? 0}%
                                </span>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-400 text-center mt-2">
                            {securityPosture?.targetsWithCriticalPorts ?? 0} targets exposing sensitive services
                        </p>
                    </CardContent>
                </Card>

                {/* No Known Exposure */}
                <Card className="bg-[#0b0f17] border-zinc-800/80">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex justify-between items-center">
                            NO KNOWN EXPOSURE
                            <ShieldCheck className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-2">
                        <div className="h-32 w-32 relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={10}
                                    data={cleanTargetsData}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                    <RadialBar background={{ fill: "#18181b" }} dataKey="value" cornerRadius={10} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-white">
                                    {securityPosture?.targetsWithoutKnownIssues ?? 0}
                                </span>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-400 text-center mt-2">
                            targets clean under standard checks
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Evolución / Deriva de Red con Horizontal Bar Chart */}
            <Card className="bg-[#0b0f17] border-zinc-800/80">
                <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/50 pb-4">
                    <div>
                        <CardTitle className="text-sm font-semibold text-white">Network Drift & Mutations</CardTitle>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            {evolution?.changesDetected ?? 0} state changes detected across the surface
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {evolution?.changeTypes.map((item: any) => (
                            <Badge key={item.type} variant="secondary" className="bg-zinc-900 border border-zinc-700/60 text-zinc-300 text-[11px]">
                                {item.type ?? 0}: {item.totalChanges ?? 0}
                            </Badge>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="text-xs text-zinc-400 mb-4">Highest variability attributes:</div>
                    <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={evolution?.mostChangedFields ?? []}
                                margin={{ top: 0, right: 30, left: 40, bottom: 0 }}
                            >
                                <XAxis type="number" stroke="#52525b" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis
                                    dataKey="field"
                                    type="category"
                                    stroke="#a1a1aa"
                                    fontSize={11}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "6px", fontSize: "12px" }}
                                    cursor={{ fill: "rgba(255, 255, 255, 0.03)" }}
                                />
                                <Bar dataKey="totalChanges" fill="#10b981" radius={[0, 4, 4, 0]} barSize={16} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}