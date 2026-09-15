import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AboutPage() {
    return (
        <main className="flex min-h-full w-full items-center justify-center py-8">
            <div className="w-full max-w-4xl space-y-8 font-mono text-zinc-300">
                {/* HEADER */}
                <div className="border-b border-zinc-800 pb-4">
                    <div className="flex items-center gap-2">
                        <span className="text-amber-500 font-bold text-lg">[&gt;]</span>
                        <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
                            RADAR // System Overview
                        </h1>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                        Attack Surface Differential Engine & Security Reconnaissance Platform
                    </p>
                </div>

                {/* 1. PROBLEM VS SOLUTION */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                        <h2 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-2">
            // The Problem
                        </h2>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Traditional reconnaissance tools (OSINT, Nmap, Masscan) generate massive volumes of static data. Auditors and Red Team teams experience <strong className="text-zinc-200">cognitive fatigue</strong> when identifying critical infrastructure mutations across thousands of lines of reports.
                        </p>
                    </div>

                    <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                        <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            // The Differential Approach
                        </h2>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            RADAR abstracts the noise by focusing exclusively on <strong className="text-zinc-200">Deltas (state mutations)</strong>. It analyzes which subdomains appeared, which services went down, and which HTTP configurations or ports changed between scan iterations in real time.
                        </p>
                    </div>
                </div>

                {/* 2. ARCHITECTURE & KEY DECISIONS */}
                <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-lg space-y-4">
                    <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-900 pb-2">
                        Core Architecture & Technical Decisions
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div className="space-y-1">
                            <span className="text-zinc-200 font-semibold block">01. Multi-Tenant Isolation</span>
                            <p className="text-zinc-500 text-[11px] leading-normal">
                                Strict tenant data isolation through relational RBAC (<code className="text-amber-500/80">tenant_organizations</code>) at the database level to prevent scope leaks between audits.
                            </p>
                        </div>

                        <div className="space-y-1">
                            <span className="text-zinc-200 font-semibold block">02. State Diffing Engine</span>
                            <p className="text-zinc-500 text-[11px] leading-normal">
                                An optimized $O(N)$ comparison engine that calculates differences across hierarchical structures (IPs, FQDNs, Open Ports, HTTP Headers) without overloading persistence.
                            </p>
                        </div>

                        <div className="space-y-1">
                            <span className="text-zinc-200 font-semibold block">03. Domain Scope Precision</span>
                            <p className="text-zinc-500 text-[11px] leading-normal">
                                Strict handling of root domains and nested subdomains to prevent collisions between targets during ingestion.
                            </p>
                        </div>
                    </div>
                </div>

                {/* 3. TECH STACK */}
                <div className="p-5 bg-zinc-900/30 border border-zinc-800 rounded-lg space-y-3">
                    <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                        Engine Stack & Specifications
                    </h2>

                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className="px-2 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded font-mono">
                            Next.js 14 (App Router)
                        </span>
                        <span className="px-2 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded font-mono">
                            TypeScript
                        </span>
                        <span className="px-2 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded font-mono">
                            SQLite (WAL Mode) / Node.js
                        </span>
                        <span className="px-2 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded font-mono">
                            Edge Middleware (Jose JWT)
                        </span>
                        <span className="px-2 py-1 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded font-mono">
                            Tailwind CSS & Shadcn UI
                        </span>
                    </div>
                </div>

                {/* FOOTER METRICS */}
                <div className="flex items-center justify-between text-[11px] text-zinc-600 border-t border-zinc-900 pt-4">
                    <span>RADAR v1.0.0 — Security Engineering Portfolio</span>
                    <span>Built by Software / Security Engineer</span>
                </div>

                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md border border-zinc-800 px-3 py-2 text-xs text-zinc-400 transition-colors hover:border-amber-500/50 hover:text-amber-400"
                >
                    <ArrowLeft className="size-3.5" />
                    Back to dashboard
                </Link>
            </div>
        </main>
    );
}