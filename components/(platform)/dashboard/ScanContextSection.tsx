import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Globe, Layers, Shield } from "lucide-react";

interface InfrastructureMetric {
    id: string;
    label: string;
    value: number;
    subtitle: string;
    icon: typeof Globe;
}

interface ScanContextSectionProps {
    discoveredAssets?: number;
    identifiedStacks?: number;
    assetsWithOpenPorts?: number;
    scanStatus?: string;
    completedDate?: string;
}

function InfrastructureOverview({
    discoveredAssets,
    identifiedStacks,
    assetsWithOpenPorts,
}: Required<Pick<ScanContextSectionProps, "discoveredAssets" | "identifiedStacks" | "assetsWithOpenPorts">>) {
    const metrics: InfrastructureMetric[] = [
        {
            id: "assets",
            label: "Assets",
            value: discoveredAssets,
            subtitle: "Discovered assets",
            icon: Globe,
        },
        {
            id: "technology",
            label: "Technology",
            value: identifiedStacks,
            subtitle: "Identified stacks",
            icon: Layers,
        },
        {
            id: "exposure",
            label: "Exposure",
            value: assetsWithOpenPorts,
            subtitle: "Assets with open ports",
            icon: Shield,
        },
    ];

    return (
        <Card className="lg:col-span-7 rounded-xl border border-slate-200/90 bg-white shadow-2xs p-4 space-y-3.5 py-4 gap-0">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <Globe className="size-4 text-slate-500" />
                        <h3>Infrastructure Overview</h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                        A concise overview of the scanned external footprint.
                    </p>
                </div>
            </div>
            <InfrastructureMetricCards metrics={metrics} />
        </Card>
    );
}

function InfrastructureMetricCards({ metrics }: { metrics: InfrastructureMetric[] }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {metrics.map((metric) => {
                const MetricIcon = metric.icon;

                return (
                    <div
                        key={metric.id}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 space-y-1.5"
                    >
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            <MetricIcon className="size-3 text-slate-400" />
                            <span>{metric.label}</span>
                        </div>

                        <div className="text-lg font-extrabold text-slate-900">
                            {metric.value}
                        </div>

                        <div className="text-[11px] text-slate-500">
                            {metric.subtitle}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function LatestScanCard({
    scanStatus,
    completedDate,
}: Required<Pick<ScanContextSectionProps, "scanStatus" | "completedDate">>) {
    return (
        <Card className="lg:col-span-5 rounded-xl border border-slate-200/90 bg-white shadow-2xs p-4 flex flex-col justify-between py-4 gap-0">
            <div className="space-y-2.5">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Latest Scan</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Context for the information displayed above.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Badge
                        variant="outline"
                        className="rounded-md border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2 py-0.5"
                    >
                        <CheckCircle2 className="size-3 mr-1" />
                        {scanStatus}
                    </Badge>
                    <span className="text-xs font-medium text-slate-700">
                        {completedDate}
                    </span>
                </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed pt-3 border-t border-slate-100 mt-3">
                This overview reflects the latest completed scan. Historical changes and
                scan-to-scan comparisons live in{" "}
                <span className="font-medium text-slate-700">
                    Scan History &amp; Deltas
                </span>
                .
            </p>
        </Card>
    );
}

export function ScanContextSection({
    discoveredAssets = 33,
    identifiedStacks = 27,
    assetsWithOpenPorts = 19,
    scanStatus = "Completed",
    completedDate = "Nov 19, 2026",
}: ScanContextSectionProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <InfrastructureOverview
                discoveredAssets={discoveredAssets}
                identifiedStacks={identifiedStacks}
                assetsWithOpenPorts={assetsWithOpenPorts}
            />
            <LatestScanCard scanStatus={scanStatus} completedDate={completedDate} />
        </div>
    );
}
