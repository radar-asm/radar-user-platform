"use client"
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
import { ClientDeltaComponent } from './deltaClientcomponent';
import { GenerateReportButton } from '@/app/dashboard/delta-log/PdfButton/PdfButton';

export default function TopDeltaDashboardComponent({ history, scanId }: DeltaPageProps) {

    const chartData = history.map((scan: History) => ({
        ...scan,
        label: `Scan ${scan.id}`,
    }));

    return (
        <Card className="w-full border-zinc-800 bg-zinc-950">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-zinc-900 pb-4">
                <div className="space-y-1">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-100">
                        [CHANGES_BY_SCAN] // METRICS_TIMELINE
                    </CardTitle>
                    <CardDescription className="text-xs text-zinc-500">
                        &gt; Select a scan to view its changed hosts.
                    </CardDescription>
                </div>
                {scanId && (
                    <div className="shrink-0">
                        <GenerateReportButton scanId={scanId} />
                    </div>
                )}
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
                <ClientDeltaComponent history={history} />
                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-green-500" />Discovered</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-amber-500" />Modified</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-red-500" />Removed</span>
                </div>
            </CardContent>
        </Card>
    );
}
