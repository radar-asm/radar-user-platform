"use client";

import React from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, ShieldAlert, ShieldCheck, Zap, Lock } from "lucide-react";

export default function PricingPlans() {
    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 p-4 font-mono">
            {/* Header Sección */}
            <div className="flex flex-col items-center text-center space-y-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-500 font-semibold">
                    <Zap className="size-4 animate-pulse" />
                    <span>Subscription & Recon Tiers</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                    SURFACE SCANNING PLANS
                </h2>
                <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
                    Scale your continuous asset discovery and attack surface intelligence based on your infrastructure footprint.
                </p>
            </div>

            {/* Grid de Planes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

                {/* TIER 1: COMMUNITY / FREE */}
                <Card className="bg-zinc-950 border-zinc-900 text-white flex flex-col justify-between">
                    <CardHeader className="space-y-3">
                        <div className="flex justify-between items-center">
                            <Badge variant="outline" className="border-zinc-800 text-zinc-400 text-[10px] uppercase font-mono">
                                PoC Tier
                            </Badge>
                            <ShieldAlert className="size-4 text-zinc-600" />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-bold tracking-wide text-zinc-200">
                                COMMUNITY / FREE
                            </CardTitle>
                            <CardDescription className="text-zinc-500 text-xs mt-1">
                                Basic manual reconnaissance for independent research or single target checks.
                            </CardDescription>
                        </div>
                        <div className="pt-2">
                            <span className="text-3xl font-extrabold text-white">$0</span>
                            <span className="text-zinc-500 text-xs"> / forever</span>
                        </div>
                    </CardHeader>

                    <Separator className="bg-zinc-900" />

                    <CardContent className="pt-6 flex-1 space-y-4 text-xs text-zinc-300">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                            Included Capabilities
                        </div>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-amber-500 shrink-0 mt-0.5" />
                                <span>Limited Manual Scans per month</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-amber-500 shrink-0 mt-0.5" />
                                <span>Personalized Technical Support / Advisory</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-amber-500 shrink-0 mt-0.5" />
                                <span>Nmap port inspection (Requires verified org or assigned auditor status)</span>
                            </li>
                            <li className="flex items-start gap-2.5 opacity-40 line-through">
                                <Lock className="size-3.5 text-zinc-600 shrink-0 mt-0.5" />
                                <span>Historical Delta Logs & Asset Mutation Tracking</span>
                            </li>
                            <li className="flex items-start gap-2.5 opacity-40 line-through">
                                <Lock className="size-3.5 text-zinc-600 shrink-0 mt-0.5" />
                                <span>Scheduled Cron Audit Execution</span>
                            </li>
                        </ul>
                    </CardContent>

                    <CardFooter className="pt-4 border-t border-zinc-900">
                        <Button
                            disabled
                            variant="outline"
                            className="w-full border-zinc-900 text-zinc-500 bg-zinc-900/40 font-mono text-xs cursor-default"
                        >
                            CURRENT TIER
                        </Button>
                    </CardFooter>
                </Card>

                {/* TIER 2: ENTERPRISE / PREMIUM */}
                <Card className="bg-zinc-950 border-amber-500/30 text-white flex flex-col justify-between relative overflow-hidden shadow-lg shadow-amber-500/5">
                    {/* Accent Ribbon / Top Bar */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />

                    <CardHeader className="space-y-3 pt-7">
                        <div className="flex justify-between items-center">
                            <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] uppercase font-mono">
                                RECOMMENDED FOR TEAMS
                            </Badge>
                            <ShieldCheck className="size-4 text-amber-400" />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-bold tracking-wide text-white">
                                ENTERPRISE / PRO
                            </CardTitle>
                            <CardDescription className="text-zinc-400 text-xs mt-1">
                                Continuous perimeter surveillance, automated scans and full mutation history.
                            </CardDescription>
                        </div>
                        <div className="pt-2">
                            <span className="text-3xl font-extrabold text-[#deff9a]">$149</span>
                            <span className="text-zinc-500 text-xs"> / month (Billed Annually)</span>
                        </div>
                    </CardHeader>

                    <Separator className="bg-zinc-900" />

                    <CardContent className="pt-6 flex-1 space-y-4 text-xs text-zinc-300">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                            Advanced Security Stack
                        </div>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-[#deff9a] shrink-0 mt-0.5" />
                                <span><strong className="text-white">Full Historical Delta Logs</strong> (Track asset mutations over time)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-[#deff9a] shrink-0 mt-0.5" />
                                <span><strong className="text-white">Scheduled Automated Scans</strong> (Continuous Cron Monitoring)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-[#deff9a] shrink-0 mt-0.5" />
                                <span>Nmap active probing (Verified Orgs & MSSP Auditor members)</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-[#deff9a] shrink-0 mt-0.5" />
                                <span>Unlimited Surface & Subdomain OSINT Discovery</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Check className="size-4 text-[#deff9a] shrink-0 mt-0.5" />
                                <span>Priority Advisory & Incident Isolation Support</span>
                            </li>
                        </ul>
                    </CardContent>

                    <CardFooter className="pt-4 border-t border-zinc-900">
                        <Button
                            disabled
                            className="w-full bg-amber-500 text-zinc-950 font-bold text-xs h-10 shadow-sm transition-colors cursor-default opacity-90"
                        >
                            UPGRADE TO ENTERPRISE PLAN
                        </Button>
                    </CardFooter>
                </Card>

            </div>
        </div>
    );
}