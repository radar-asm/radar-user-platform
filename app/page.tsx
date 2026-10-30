import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronDown,
  Terminal,
  ShieldAlert,
  Check,
  Building2,
  UserCheck,
  Lock,
  Search,
  Network,
  CpuIcon,
  FileText,
  Sparkles,
  ShieldCheck,
  Target,
  Layers,
  Activity,
  ArrowRight
} from "lucide-react";
import { GeoDistributionSection } from '@/components/map/homeGeo';
import { PublicTelemetrySection } from '@/components/telemetry/Telemetry';

import Link from 'next/link';
import { headers } from 'next/headers';
import { TopWebServersSection } from '@/components/telemetry/TopWebServerSection';
import Action from './pricing/calendly';
import { AccountTiersSection } from '@/components/home.tsx/AccountTiersSection';
import HomeNav from '@/components/home.tsx/Nav';

export const dynamic = "force-dynamic";

export interface CoverageData {
  totalTargets: number;
  totalScans: number;
  totalIps: number;
}

export interface ChangeTypeItem {
  type: string;
  totalChanges: number;
}

export interface ChangedFieldItem {
  field: string;
  totalChanges: number;
}

export interface EvolutionData {
  changesDetected: number;
  changeTypes: ChangeTypeItem[];
  mostChangedFields: ChangedFieldItem[];
}

export interface SecurityPostureData {
  targetsWithCriticalPorts: number;
  criticalPortsPercentage: number;
  targetsWithInsecureHeaders: number;
  insecureHeadersPercentage: number;
  targetsWithoutKnownIssues: number;
}

export interface GeoDistributionItem {
  country: string;
  totalTargets: number;
  proxyTargets: number;
}

export interface InfrastructureData {
  geoDistribution: GeoDistributionItem[];
}

export interface WebServerItem {
  server: string;
  totalTargets: number;
}

export interface ExposedPortItem {
  port: number;
  service: string;
  totalExposed: number;
}

export interface TechnologyData {
  topWebServers: WebServerItem[];
  topExposedPorts: ExposedPortItem[];
}

export interface TelemetryData {
  coverage: CoverageData;
  securityPosture: SecurityPostureData;
  evolution: EvolutionData;
  infrastructure: InfrastructureData;
  technology: TechnologyData;
}

async function fetchDeltaHomeData() {
  try {
    const requestHeaders = await headers();
    const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
    const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';

    if (!host) return null;

    const res = await fetch(`${protocol}://${host}/api/homeDelta`, {
      cache: 'no-store'
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (error) {
    console.error("Error al traer los datos al home:", error);
    return null;
  }
}

export default async function Home() {
  const telemetryData: TelemetryData = await fetchDeltaHomeData();

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500 selection:text-black">

      {/* HEADER & HERO SECTION */}
      <header className="relative overflow-hidden border-b border-zinc-900 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] pt-6 pb-24">
        <HomeNav />
        {/* Hero Headline */}
        <div className="container max-w-5xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-6 border border-emerald-500/30 bg-emerald-500/5 px-4 py-1.5 font-mono text-xs text-emerald-400 tracking-widest uppercase">
            <span className="w-2 h-2 rounded-none bg-emerald-400 animate-pulse" />
            Continuous Threat Exposure Management (CTEM)
          </div>

          <h1 className="text-2xl sm:text-6xl font-black tracking-tight text-white  max-w-4xl mx-auto leading-[1.1] font-mono">
            PREEMPTIVE_EXPOSURE <span className="text-emerald-500">::</span> DETECT_DRIFT
          </h1>

          <p className="mt-6 text-xs sm:text-lg text-zinc-400 max-w-2xl mx-auto font-mono leading-relaxed">
            &gt; Continuously discover, validate, and prioritize external attack surface exposures before attackers exploit them. Machine-speed reconnaissance paired with immutable drift tracking.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row font-mono">
            <div className='w-xs'>
              <Action />
            </div>
            <Link
              href="/signup?type=enterprise"
              className="text-xs text-zinc-300 w-xs items-center justify-center transition-colors hover:text-emerald-400 border border-emerald-800 bg-black/50 h-10 px-6 flex items-center rounded-none"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <main>

        {/* OPERATING MODEL / PIPELINE SECTION */}
        <section className="border-b border-zinc-900 bg-black py-20 font-mono">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-emerald-500">// operating_model</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Continuous Exposure Mitigation Loop
              </h2>
              <p className="mt-2 text-xs text-zinc-400 max-w-2xl leading-relaxed">
                A unified 6-step pipeline designed to eliminate unknown risks, validate real dangers, and streamline perimeter remediation.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* STEP 01 */}
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_01] // DISCOVERY</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Search className="size-4 text-emerald-500" /> Autonomous Surface Mapping
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  Deep black-box discovery mapping all external assets, vendor-managed domains, and unindexed web shadow endpoints.
                </p>
              </article>

              {/* STEP 02 */}
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_02] // INVENTORY</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CpuIcon className="size-4 text-emerald-500" /> Tech Stack Fingerprinting
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  Automated TLS, DNS validation, and HTTP header parsing to attribute asset types, web servers, and cloud infrastructure.
                </p>
              </article>

              {/* STEP 03 */}
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_03] // ASSESSMENT</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Network className="size-4 text-emerald-500" /> Continuous Security Testing
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  Non-disruptive examination of open ports, misconfigurations, and active perimeter services across verified scopes.
                </p>
              </article>

              {/* STEP 04 */}
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_04] // VALIDATION</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="size-4 text-emerald-500" /> Real Danger Focus & CVEs
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  Correlating fingerprint data directly with CVE databases to validate real-world exploitability, eliminating noise.
                </p>
              </article>

              {/* STEP 05 */}
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_05] // DRIFT_TRACKING</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="size-4 text-emerald-500" /> Immutable Change Deltas
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  Historical mutation logs detailing configuration changes, newly opened ports, and subdomains over time.
                </p>
              </article>

              {/* STEP 06 */}
              <article className="border border-emerald-500/30 bg-emerald-500/5 p-6 relative group hover:border-emerald-500/60 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-emerald-500" />
                <p className="text-xs text-emerald-400 mb-3">[STAGE_06] // AI_REMEDIATION</p>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="size-4 text-emerald-400 animate-pulse" /> Agentic Guidance & Fuzzing
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                  Targeted environment variable fuzzing paired with AI advisory feeds for board-ready PDF security audits.
                </p>
              </article>
            </div>
          </div>
        </section>


        {/* USE CASES SECTION (STAGGERED CASCADE LAYOUT) */}
        <section className="border-b border-zinc-900 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] py-20 font-mono">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-emerald-500">// enterprise_use_cases</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Augment Your Security Initiatives
              </h2>
              <p className="mt-2 text-xs text-zinc-400 max-w-2xl">
                Extend visibility, automation, and control across your entire digital infrastructure.
              </p>
            </div>

            {/* Grilla con margen inferior extra para compensar el desplazamiento de la última card */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 pb-0 lg:pb-16">

              {/* CARD 1: Posición normal (Base) */}
              <div className="border border-zinc-800/80 bg-black p-5 space-y-3 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <ShieldCheck className="size-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Shadow IT Visibility</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Discover unmanaged web apps and unindexed endpoints to remediate your unknown unknowns.
                </p>
              </div>

              {/* CARD 2: Ligero desplazamiento hacia abajo */}
              <div className="border border-zinc-800/80 bg-black p-5 space-y-3 lg:translate-y-4 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <Activity className="size-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Rapid Zero-Day Detection</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Identify newly exposed vulnerabilities across your stack at machine speed before attackers scan them.
                </p>
              </div>

              {/* CARD 3: Desplazamiento medio hacia abajo */}
              <div className="border border-zinc-800/80 bg-black p-5 space-y-3 lg:translate-y-8 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <Target className="size-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Unified Vulnerability Triage</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Prioritize findings based on real exploitability, severity, asset business context, and threat intelligence.
                </p>
              </div>

              {/* CARD 4: Máximo desplazamiento hacia abajo */}
              <div className="border border-zinc-800/80 bg-black p-5 space-y-3 lg:translate-y-12 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <Layers className="size-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Systematic Surface Reduction</h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Track asset drift over time to deliver board-ready improvement metrics and historical audit trails.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* ACCOUNT TIERS & ACCESS MATRIX */}
        <AccountTiersSection />

        {/* GLOBAL TELEMETRY SECTION */}
        <section className="py-20 space-y-12 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] font-mono">
          <div className="container mx-auto max-w-6xl px-4">
            <p className="text-xs text-emerald-500 uppercase tracking-widest">// engine_telemetry</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Global Infrastructure Feed</h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-400">
              Live visualization of evaluated nodes, cross-border configuration baselines, and active security checks processed by worker nodes.
            </p>
          </div>
          {telemetryData ? (
            <>
              <GeoDistributionSection geoData={telemetryData.infrastructure.geoDistribution} isLoading={false} />
              <TopWebServersSection webServers={telemetryData.technology.topWebServers} />
              <PublicTelemetrySection data={telemetryData} />
            </>
          ) : (
            <div className="text-center py-12 text-zinc-600 text-xs font-mono">
              &gt; TELEMETRY FEED SYNCHRONIZED / STANDBY FOR LIVE NODES.
            </div>
          )}
        </section>

        {/* FAQ SECTION */}
        <section className="border-t border-zinc-900 bg-black py-16 font-mono">
          <div className="container mx-auto max-w-4xl px-4">
            <p className="text-xs uppercase tracking-widest text-emerald-500">// technical_faq</p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Specifications & Architecture
            </h2>
            <div className="mt-8 divide-y divide-zinc-900 border-y border-zinc-900">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; What architectural pattern does RADAR use?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400">
                  RADAR relies on a distributed microservices pattern featuring a Next.js control plane, a high-performance Bun/TypeScript API, and isolated Docker worker nodes communicating via HMAC-SHA256 encrypted channels.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; How are deep invasive scans authorized?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400">
                  Invasive probing (e.g, active scanning) requires an explicit <strong>Ownership Challenge</strong> (DNS/HTTP token proof) to guarantee scans are only executed on verified, authorized enterprise perimeters.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; What tools are executed inside the worker containers?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400">
                  Worker processes natively orchestrate isolated binaries including Subfinder, Assetfinder, dnsx, httpx, WhatWeb, and Nmap, streaming SSE execution feeds back to the control plane.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900 bg-black text-zinc-500 py-8 text-xs font-mono">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-zinc-300 tracking-wider uppercase">
              RADAR // EASM Core
            </span>
            <p className="mt-1 text-zinc-600">
              Next.js • Bun • Docker • TypeScript
            </p>
          </div>
          <div className="flex gap-6">
            <a
              href="mailto:8634t0djp@mozmail.com"
              className="hover:text-emerald-400 transition-colors"
            >
              [contact_engineering]
            </a>
            <a
              href="https://github.com/Chmod351/radar-service"
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-400 transition-colors"
            >
              [github_source]
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}