import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
    Activity,
    ArrowRight,
    CheckCircle2,
    Eye,
    Globe,
    Layers,
    Shield,
    ShieldAlert,
    Terminal,
} from "lucide-react";

type FindingStatus = "REVIEW_REQUIRED" | "REPORTED" | "OBSERVED";

interface MockFinding {
    id: string;
    status: FindingStatus;
    title: string;
    affectedLabel: string;
    description: string;
    evidence: string[];
    actionTitle: string;
    actionDescription: string;
    confidenceNote: string;
    ctaLabel: string;
}

const STATUS_CONFIG: Record<
    FindingStatus,
    {
        label: string;
        className: string;
        icon: typeof ShieldAlert;
    }
> = {
    REVIEW_REQUIRED: {
        label: "Review required",
        className: "border-amber-200 bg-amber-50 text-amber-800",
        icon: ShieldAlert,
    },
    REPORTED: {
        label: "Reported vulnerability",
        className: "border-rose-200 bg-rose-50 text-rose-700",
        icon: Eye,
    },
    OBSERVED: {
        label: "Observed",
        className: "border-blue-200 bg-blue-50 text-blue-700",
        icon: Activity,
    },
};

const MOCK_FINDINGS: MockFinding[] = [
    {
        id: "ssh-reachability",
        status: "REVIEW_REQUIRED",
        title: "SSH service reachable from the internet",
        affectedLabel: "3 assets affected",
        description:
            "SSH (22/tcp) was detected as externally reachable on three assets. Public reachability increases exposure, though it does not by itself confirm a weakness.",
        evidence: [
            "svr.example.com — 22/tcp open",
            "mail.example.com — 22/tcp open",
            "vpn.example.com — 22/tcp open",
        ],
        actionTitle: "Review the need for public SSH access",
        actionDescription:
            "Confirm whether remote administration requires public access and restrict via firewall/VPN allowlists where appropriate.",
        confidenceNote: "Observed condition · Actionable preventive review",
        ctaLabel: "Inspect affected assets",
    },
    {
        id: "cve-associations",
        status: "REPORTED",
        title: "Software versions associated with CVEs",
        affectedLabel: "2 assets • 4 CVE matches",
        description:
            "Detected software versions matched four reported CVEs. Version matching is an indicator for investigation, not confirmation of exploitability.",
        evidence: [
            "api.example.com — 2 CVE matches",
            "legacy.example.com — 2 CVE matches",
        ],
        actionTitle: "Verify installed versions and vendor patch status",
        actionDescription:
            "Check exact package versions, distribution advisories, and backported fixes before prioritizing remediation.",
        confidenceNote: "Version-matched indicator · Patch status unverified",
        ctaLabel: "Inspect CVE matches",
    },
    {
        id: "additional-services",
        status: "OBSERVED",
        title: "Additional externally reachable services",
        affectedLabel: "2 assets affected",
        description:
            "Additional network services were identified on publicly reachable assets. Port discovery alone does not confirm whether they are unintended.",
        evidence: [
            "staging.example.com — service detected on public port",
            "metrics.example.com — monitoring service detected",
        ],
        actionTitle: "Confirm whether external access is intended",
        actionDescription:
            "Validate the business purpose of each exposed service and restrict internal or non-production endpoints.",
        confidenceNote: "Observed service · Business intent to confirm",
        ctaLabel: "Inspect affected assets",
    },
];

function FindingCard({ finding }: { finding: MockFinding }) {
    const status = STATUS_CONFIG[finding.status];
    const StatusIcon = status.icon;

    return (
        <Card className="rounded-xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden py-0 gap-0">
            {/* Finding identification and context */}
            <div className="p-4 pb-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <Badge
                            variant="outline"
                            className={`rounded-md text-[10px] font-bold uppercase whitespace-nowrap ${status.className}`}
                        >
                            <StatusIcon className="size-3 mr-1" />
                            {status.label}
                        </Badge>

                        <h3 className="text-sm font-bold text-slate-900">
                            {finding.title}
                        </h3>
                    </div>

                    <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                        {finding.affectedLabel}
                    </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                    {finding.description}
                </p>
            </div>

            {/* Evidence and recommended action */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 px-4 pb-4">
                <Card className="rounded-lg bg-slate-50 border border-slate-200/80 shadow-none p-3 min-w-0 py-3 gap-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        <Terminal className="size-3" />
                        <span>Affected Assets &amp; Evidence</span>
                    </div>

                    <ul className="space-y-1.5">
                        {finding.evidence.map((item) => (
                            <li
                                key={item}
                                className="font-mono text-[11px] text-slate-700 break-words "
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                </Card>

                <Card className="rounded-lg bg-slate-50 border border-slate-200/80 shadow-none p-3 flex flex-col justify-between py-3 gap-0">
                    <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            <Eye className="size-3" />
                            <span>Suggested Next Step</span>
                        </div>

                        <p className="text-xs font-semibold text-slate-900">
                            {finding.actionTitle}
                        </p>

                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            {finding.actionDescription}
                        </p>
                    </div>
                </Card>
            </div>

            {/* Confidence and navigation */}
            <div className="border-t border-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400">
                    {finding.confidenceNote}
                </span>

                <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                // TODO: Navigate to the affected assets or corresponding findings.
                >
                    {finding.ctaLabel}
                    <ArrowRight className="size-3.5" />
                </button>
            </div>
        </Card>
    );
}

export function MiddleDashboardPanel() {
    return (
        <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Attention Required  ( this component is a mock)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Notable findings from the latest scan, with supporting evidence and
                        suggested next steps.
                    </p>
                </div>

                <Badge
                    variant="outline"
                    className="rounded-full border-slate-200 bg-slate-50 text-slate-700 text-[11px] font-medium px-2.5 py-0.5"
                >
                    {MOCK_FINDINGS.length} findings
                </Badge>
            </div>

            <div className="space-y-4">
                {MOCK_FINDINGS.map((finding) => (
                    <FindingCard key={finding.id} finding={finding} />
                ))}
            </div>
            <div className="pt-1">
                <ScanContextSection />
            </div>
        </Card>
    );
}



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

export function ScanContextSection({
    discoveredAssets = 33,
    identifiedStacks = 27,
    assetsWithOpenPorts = 19,
    scanStatus = "Completed",
    completedDate = "Nov 19, 2026",
}: ScanContextSectionProps) {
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Infrastructure Overview */}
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
            </Card>

            {/* Latest Scan */}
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
        </div>
    );
}