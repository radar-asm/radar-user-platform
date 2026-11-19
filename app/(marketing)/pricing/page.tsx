import Action from '@/components/ui/action/calendly';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, Lock, ShieldAlert, ShieldCheck, Zap } from "lucide-react";

export default function PricingPlans() {
    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 p-4 font-mono">
            {/* Header Sección */}
            <div className="flex flex-col items-center text-center space-y-2">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    <Zap className="size-3.5 animate-pulse text-blue-600" />
                    <span>Subscription & Recon Tiers</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                    SURFACE SCANNING PLANS
                </h2>
                <p className="text-slate-500 text-xs md:text-sm max-w-xl">
                    Scale your continuous asset discovery and attack surface intelligence based on your infrastructure footprint.
                </p>
            </div>

            {/* Grid de Planes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

                {/* TIER 1: FREE / COMMUNITY */}
                <Card className="bg-white border-slate-200/80 text-slate-900 flex flex-col justify-between relative overflow-hidden shadow-sm rounded-2xl">
                    <CardHeader className="space-y-3">
                        <div className="flex justify-between items-center">
                            <Badge variant="outline" className="border-slate-200 text-slate-600 text-[10px] uppercase font-mono bg-slate-50">
                                PoC Tier
                            </Badge>
                            <ShieldAlert className="size-4 text-slate-400" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-bold tracking-wide text-slate-800">
                                COMMUNITY / FREE
                            </CardTitle>
                            <CardDescription className="text-slate-500 text-xs mt-1">
                                Basic manual reconnaissance for independent research or single target checks.
                            </CardDescription>
                        </div>
                        <div className="pt-2">
                            <span className="text-3xl font-extrabold text-slate-900">$0</span>
                            <span className="text-slate-400 text-xs"> / forever</span>
                        </div>
                    </CardHeader>

                    <Separator className="bg-slate-100" />

                    <CardContent className="pt-6 flex-1 space-y-4 text-xs text-slate-600">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                            Included Capabilities
                        </div>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Limited Manual Scans per month</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Standard Community & Documentation Support</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Basic Subdomain & DNS Surface Mapping</span>
                            </li>
                            <li className="flex items-start gap-2.5 opacity-40 line-through">
                                <Lock className="size-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span>Historical Delta Logs & Asset Mutation Tracking</span>
                            </li>
                            <li className="flex items-start gap-2.5 opacity-40 line-through">
                                <Lock className="size-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span>Scheduled Cron Audit Execution & Active Probing</span>
                            </li>
                        </ul>
                    </CardContent>

                    <CardFooter className="pt-4 border-t border-slate-100">
                        <Button
                            disabled
                            variant="outline"
                            className="w-full border-slate-200 text-slate-400 bg-slate-50 font-mono text-xs h-10 cursor-default rounded-xl"
                        >
                            CURRENT TIER
                        </Button>
                    </CardFooter>
                </Card>

                {/* TIER 2: ENTERPRISE / PRO */}
                <Card className="bg-white border-blue-200 text-slate-900 flex flex-col justify-between relative overflow-hidden shadow-md shadow-blue-500/5 rounded-2xl ring-1 ring-blue-500/20">
                    {/* Accent Top Bar */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600" />

                    <CardHeader className="space-y-3">
                        <div className="flex justify-between items-center">
                            <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] uppercase font-mono">
                                RECOMMENDED FOR TEAMS
                            </Badge>
                            <ShieldCheck className="size-4 text-blue-600" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-bold tracking-wide text-slate-900">
                                ENTERPRISE / PRO
                            </CardTitle>
                            <CardDescription className="text-slate-500 text-xs mt-1">
                                Continuous perimeter surveillance, automated scans, and custom scope monitoring.
                            </CardDescription>
                        </div>
                        <div className="pt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-blue-600 uppercase tracking-tight">Custom Scope</span>
                            <span className="text-slate-400 text-xs">/ tailored to assets</span>
                        </div>
                    </CardHeader>

                    <Separator className="bg-slate-100" />

                    <CardContent className="pt-6 flex-1 space-y-4 text-xs text-slate-600">
                        <div className="text-[10px] uppercase tracking-wider text-blue-600 font-semibold">
                            Advanced Security Stack
                        </div>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span><strong className="text-slate-900 font-medium">Full Historical Delta Logs</strong> (Track asset mutations over time)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span><strong className="text-slate-900 font-medium">Scheduled Automated Scans</strong> (Continuous Cron Monitoring)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Active probing & Port Inspection (Verified Orgs & MSSP)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Unlimited Surface, ASN & Subdomain Discovery</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>Dedicated Advisory & Incident Response Support</span>
                            </li>
                        </ul>
                    </CardContent>

                    <CardFooter className="pt-4 border-t border-slate-100 w-full">
                        <div className="w-full [&_button]:w-full [&_button]:rounded-xl [&_button]:font-mono [&_button]:text-xs [&_button]:h-10">
                            <Action />
                        </div>
                    </CardFooter>
                </Card>

            </div>
        </div>
    );
}