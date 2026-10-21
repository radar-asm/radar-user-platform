"use client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, ShieldCheck, Activity, Globe, Server } from "lucide-react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    RadialBarChart,
    RadialBar,
    PolarAngleAxis,
} from "recharts";
import { MetricCard } from '../cards/MetricCard';
import RadialMetricCard from '../cards/RadialMetricCArd';

export function PublicTelemetrySection({ data }: { data: any }) {
    const { coverage, securityPosture, evolution } = data;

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
        <section className="w-full max-w-6xl mx-auto py-8 px-4 space-y-6 font-mono">
            <div className="space-y-1">
                <p className="text-xs text-emerald-500 uppercase tracking-widest">// telemetry_aggregates</p>
            </div>

            {/* Hero Metrics: Cobertura con Sparklines */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Monitored Targets */}
                <MetricCard
                    title='[METRIC_01] // MONITORED_TARGETS'
                    subtitle='> Unique hosts observed'
                    coverage={coverage?.totalTargets?.toLocaleString()}
                    description="Hosts y subdominios únicos identificados activamente en la superficie de ataque observada."
                />


                {/* Executed Scans */}
                <MetricCard
                    title='[METRIC_01] // MONITORED_TARGETS'
                    icon={<Activity className="h-4 w-4 text-emerald-400" />}
                    subtitle='&gt; Completed probes'
                    coverage={coverage?.totalScans}
                    description="Escaneos completos de fase 3 (reconocimiento profundo + análisis de vulnerabilidades) ejecutados por los workers."

                />

                {/* Mapped IPs */}
                <MetricCard
                    title='[METRIC_03] // MAPPED_IPS'
                    icon={<Server className="h-4 w-4 text-emerald-400" />}
                    subtitle='&gt; Associated network nodes'
                    coverage={coverage?.totalIps}
                    description="Direcciones IP públicas resueltas e infraestructura subyacente asociada a los dominios objetivo."
                />
            </div>

            {/* Postura de Seguridad: Radial / Donut Charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Insecure Headers */}

                <RadialMetricCard
                    data={insecureHeadersData}
                    percentage={securityPosture?.insecureHeadersPercentage ?? 0}
                    info={securityPosture?.targetsWithInsecureHeaders ?? 0}
                    description='targets missing HSTS/CSP'
                />
                {/* Critical Ports */}
                <Card className="bg-black border-zinc-800 rounded-none hover:border-zinc-700 transition-colors">
                    <CardHeader className="pb-0 border-b border-zinc-900 py-3">
                        <CardTitle className="text-[10px] font-bold text-amber-400 uppercase tracking-widest flex justify-between items-center">
                            // CRITICAL_PORTS_EXPOSED
                            <Server className="h-4 w-4 text-amber-500" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-4 pb-4">
                        <div className="h-32 w-32 relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={8}
                                    data={criticalPortsData}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                    <RadialBar background={{ fill: "#121212" }} dataKey="value" cornerRadius={0} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-black text-white font-mono">
                                    {securityPosture?.criticalPortsPercentage ?? 0}%
                                </span>
                            </div>
                        </div>
                        <p className="text-[11px] text-zinc-500 text-center mt-3 font-mono">
                            &gt; {securityPosture?.targetsWithCriticalPorts ?? 0} targets exposing sensitive ports
                        </p>
                    </CardContent>
                </Card>

                {/* No Known Exposure */}
                <Card className="bg-black border-zinc-800 rounded-none hover:border-zinc-700 transition-colors">
                    <CardHeader className="pb-0 border-b border-zinc-900 py-3">
                        <CardTitle className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex justify-between items-center">
                            // NO_KNOWN_EXPOSURE
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-4 pb-4">
                        <div className="h-32 w-32 relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={8}
                                    data={cleanTargetsData}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                    <RadialBar background={{ fill: "#121212" }} dataKey="value" cornerRadius={0} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-black text-white font-mono">
                                    {securityPosture?.targetsWithoutKnownIssues ?? 0}
                                </span>
                            </div>
                        </div>
                        <p className="text-[11px] text-zinc-500 text-center mt-3 font-mono">
                            &gt; targets passed basic checks
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Evolución / Deriva de Red con Horizontal Bar Chart */}
            <Card className="bg-black border-zinc-800 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)]">
                <CardHeader className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-900 pb-4">
                    <div>
                        <CardTitle className="text-xs font-bold text-white uppercase tracking-wider">
                            [DRIFT_LOG] // Network Drift & Mutations
                        </CardTitle>
                        <p className="text-xs text-zinc-500 mt-1 font-mono">
                            &gt; {evolution?.changesDetected ?? 0} state changes detected across mapped surface
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2 md:mt-0">
                        {evolution?.changeTypes?.map((item: any) => (
                            <Badge key={item.type} variant="outline" className="bg-zinc-950 border-zinc-800 text-zinc-400 text-[10px] font-mono rounded-none">
                                {item.type ?? "GENERIC"}: {item.totalChanges ?? 0}
                            </Badge>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 font-mono">// highest_variability_attributes</div>
                    <div className="h-48 w-full font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={evolution?.mostChangedFields ?? []}
                                margin={{ top: 0, right: 30, left: 40, bottom: 0 }}
                            >
                                <XAxis type="number" stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis
                                    dataKey="field"
                                    type="category"
                                    stroke="#71717a"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: "#000000", borderColor: "#27272a", borderRadius: "0px", fontSize: "11px", color: "#10b981" }}
                                    cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
                                />
                                <Bar dataKey="totalChanges" fill="#10b981" radius={[0, 0, 0, 0]} barSize={12} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}