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
import { GenerateReportButton } from '@/components/(platform)/PdfButton/PdfButton';

export default function TopDeltaDashboardComponent({ history, scanId }: DeltaPageProps) {

    const chartData = history.map((scan: History) => ({
        ...scan,
        label: `Scan ${scan.id}`,
    }));

    return (
        <Card className="w-full border border-slate-200/80 bg-white shadow-sm rounded-2xl text-slate-700 font-sans">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4 pt-5 px-6">
                <div className="space-y-1">
                    <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700 font-sans">
                        Changes by Scan &bull; Metrics Timeline
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 font-sans">
                        Select a scan from below to view its changed hosts.
                    </CardDescription>
                </div>
                {scanId && (
                    <div className="shrink-0">
                        <GenerateReportButton scanId={scanId} />
                    </div>
                )}
            </CardHeader>
            <CardContent className="space-y-5 px-6 pb-6 pt-4">
                <div className="h-[280px] w-full" role="img" aria-label="Chart of discovered, modified, and removed hosts by scan">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                            barGap={4}
                            barCategoryGap="24%"
                        >
                            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                tick={{ fill: "#64748b", fontSize: 11, fontFamily: "inherit" }}
                                tickFormatter={(value: string) => value.replace("Scan ", "#")}
                            />
                            <YAxis
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#64748b", fontSize: 11, fontFamily: "inherit" }}
                                width={32}
                            />
                            <Tooltip
                                cursor={{ fill: "#f1f5f9", opacity: 0.7 }}
                                contentStyle={{
                                    backgroundColor: "#ffffff",
                                    border: "1px solid #e2e8f0",
                                    borderRadius: 12,
                                    color: "#1a1f26",
                                    fontSize: 12,
                                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                                    fontFamily: "inherit",
                                }}
                                labelStyle={{ color: "#475569", marginBottom: 4, fontWeight: 600 }}
                                formatter={(value, name) => [value, name]}
                            />
                            <Bar dataKey="added" name="Discovered" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="mutated" name="Modified" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="removed" name="Removed" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <ClientDeltaComponent history={history} />
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 font-medium">
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-emerald-500" />Discovered</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-amber-500" />Modified</span>
                    <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-rose-500" />Removed</span>
                </div>
            </CardContent>
        </Card>
    );
}