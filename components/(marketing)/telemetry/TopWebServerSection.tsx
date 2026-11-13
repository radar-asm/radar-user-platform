"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

export function TopWebServersSection({ webServers }: { webServers: { server: string; totalTargets: number }[] }) {
    return (
        <section className='w-full max-w-6xl mx-auto py-8 px-4 space-y-6 font-mono'>


            <Card className="bg-black border-zinc-800 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)] font-mono">
                <CardHeader className="border-b border-zinc-900 pb-4">
                    <CardTitle className="text-xs font-bold text-white uppercase tracking-wider">
                        [TECH_STACK] // Top Detected Edge & Web Servers
                    </CardTitle>
                    <p className="text-xs text-zinc-500 mt-1">
                        &gt; Distribution of infrastructure edge proxies and application servers
                    </p>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={webServers}
                                margin={{ top: 0, right: 30, left: 60, bottom: 0 }}
                            >
                                <XAxis type="number" stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis
                                    dataKey="server"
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
                                <Bar dataKey="totalTargets" fill="#10b981" barSize={14} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}