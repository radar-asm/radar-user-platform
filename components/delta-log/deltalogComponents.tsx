"use client";

import { useSearchParams } from "next/navigation";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { History, DeltaPageProps } from "@/app/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PrefetchLink from '../link/prefetchLink';

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatScanDate(createdAt: string) {
    const date = new Date(createdAt);
    return Number.isNaN(date.getTime()) ? "Unknown date" : dateFormatter.format(date);
}

export default function TopDeltaDashboardComponent({ history }: DeltaPageProps) {
    const searchParams = useSearchParams();
    const targetId = searchParams.get("targetId");
    const selectedId = targetId ? Number(targetId) : null;



    const chartData = history.map((scan: History) => ({
        ...scan,
        label: `Scan ${scan.id}`,
    }));

    console.log({chartData}
               )
               console.log({history})

    return (
        <Card className="w-full border-zinc-800 bg-zinc-950">
            <CardHeader className="gap-1">
                <CardTitle className="text-sm font-semibold text-zinc-100">
                    Changes by Scan
                </CardTitle>
                <CardDescription className="text-xs text-zinc-500">
                    Select a scan to view its changed hosts.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="h-[280px] w-full" role="img" aria-label="Chart of discovered, modified, and removed hosts by scan">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                            barGap={4}
                            barCategoryGap="24%"
                        >
                            <CartesianGrid vertical={false} stroke="#27272a" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                tickFormatter={(value: string) => value.replace("Scan ", "#")}
                            />
                            <YAxis
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#71717a", fontSize: 11 }}
                                width={32}
                            />
                            <Tooltip
                                cursor={{ fill: "#27272a", opacity: 0.45 }}
                                contentStyle={{
                                    backgroundColor: "#09090b",
                                    border: "1px solid #3f3f46",
                                    borderRadius: 6,
                                    color: "#f4f4f5",
                                    fontSize: 12,
                                }}
                                labelStyle={{ color: "#d4d4d8", marginBottom: 4 }}
                                formatter={(value, name) => [value, name]}
                            />
                            <Bar dataKey="added" name="Discovered" fill="#22c55e" radius={[3, 3, 0, 0]} />
                            <Bar dataKey="mutated" name="Modified" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                            <Bar dataKey="removed" name="Removed" fill="#ef4444" radius={[3, 3, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="flex flex-wrap gap-2" aria-label="Select a scan by ID and date">
                    {history.map((scan: History) => {
                        const isSelected = selectedId === scan.id;
                        const params = new URLSearchParams(searchParams.toString());
                        params.set("targetId", scan.id.toString());

                      return (
                        <>
                          <PrefetchLink url={`?${params.toString()}`}
                                key={scan.id}
                                name=""
                                aria-current={isSelected ? "page" : undefined}
                                className={`flex min-h-10 items-center gap-2 rounded-md border px-3 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${isSelected
                                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300 "
                                    : "border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900 "
                                    }`} >
 <> <span className="font-mono text-xs font-semibold">Scan #{scan.id}</span>
                                    <span className="text-xs text-zinc-500">{formatScanDate(scan.createdAt)}</span>
                                </>
                                </PrefetchLink>
                                </>
                        );
                    })}
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-sm bg-green-500" />Discovered</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-sm bg-amber-500" />Modified</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-sm bg-red-500" />Removed</span>
                </div>
            </CardContent>
        </Card>
    );
}
