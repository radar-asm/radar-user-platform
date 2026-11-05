import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldAlert,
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
import Action from '../components/action/calendly';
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

const PIPELINE_STEPS = [
  {
    stage: "[STAGE_01] // DISCOVERY",
    title: "Autonomous Surface Mapping",
    description: "Deep black-box discovery mapping all external assets, vendor-managed domains, and unindexed web shadow endpoints.",
    icon: Search,
    highlighted: false,
  },
  {
    stage: "[STAGE_02] // INVENTORY",
    title: "Tech Stack Fingerprinting",
    description: "Automated TLS, DNS validation, and HTTP header parsing to attribute asset types, web servers, and cloud infrastructure.",
    icon: CpuIcon,
    highlighted: false,
  },
  {
    stage: "[STAGE_03] // ASSESSMENT",
    title: "Continuous Security Testing",
    description: "Non-disruptive examination of open ports, misconfigurations, and active perimeter services across verified scopes.",
    icon: Network,
    highlighted: false,
  },
  {
    stage: "[STAGE_04] // VALIDATION",
    title: "Real Danger Focus & CVEs",
    description: "Correlating fingerprint data directly with CVE databases to validate real-world exploitability, eliminating noise.",
    icon: ShieldAlert,
    highlighted: false,
  },
  {
    stage: "[STAGE_05] // DRIFT_TRACKING",
    title: "Immutable Change Deltas",
    description: "Historical mutation logs detailing configuration changes, newly opened ports, and subdomains over time.",
    icon: FileText,
    highlighted: false,
  },
  {
    stage: "[STAGE_06] // AI_REMEDIATION",
    title: "Agentic Guidance & Fuzzing",
    description: "Targeted environment variable fuzzing paired with AI advisory feeds for board-ready PDF security audits.",
    icon: Sparkles,
    highlighted: true,
  },
] as const;

const USE_CASES = [
  {
    title: "Shadow IT Visibility",
    description: "Discover unmanaged web apps and unindexed endpoints to remediate your unknown unknowns.",
    icon: ShieldCheck,
    translateClass: "",
  },
  {
    title: "Rapid Zero-Day Detection",
    description: "Identify newly exposed vulnerabilities across your stack at machine speed before attackers scan them.",
    icon: Activity,
    translateClass: "lg:translate-y-4",
  },
  {
    title: "Unified Vulnerability Triage",
    description: "Prioritize findings based on real exploitability, severity, asset business context, and threat intelligence.",
    icon: Target,
    translateClass: "lg:translate-y-8",
  },
  {
    title: "Systematic Surface Reduction",
    description: "Track asset drift over time to deliver board-ready improvement metrics and historical audit trails.",
    icon: Layers,
    translateClass: "lg:translate-y-12",
  },
] as const;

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
            {/* Header de la sección */}
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-emerald-500">// operating_model</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Continuous Exposure Mitigation Loop
              </h2>
              <p className="mt-2 text-xs text-zinc-400 max-w-2xl leading-relaxed">
                A unified 6-step pipeline designed to eliminate unknown risks, validate real dangers, and streamline perimeter remediation.
              </p>
            </div>

            {/* Grid iterado dinámicamente */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PIPELINE_STEPS.map((step, index) => {
                const IconComponent = step.icon;

                return (
                  <article
                    key={index}
                    className={`p-6 relative group transition-colors ${step.highlighted
                      ? "border border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60"
                      : "border border-zinc-800/80 bg-zinc-950/60 hover:border-emerald-500/50"
                      }`}
                  >
                    <div
                      className={`absolute top-0 left-0 w-full h-[2px] ${step.highlighted
                        ? "bg-emerald-500"
                        : "bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                        }`}
                    />

                    <p className="text-xs text-emerald-400 mb-3">{step.stage}</p>

                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <IconComponent
                        className={`size-4 ${step.highlighted ? "text-emerald-400 animate-pulse" : "text-emerald-500"
                          }`}
                      />
                      {step.title}
                    </h3>

                    <p className={`mt-3 text-xs leading-relaxed ${step.highlighted ? "text-zinc-300" : "text-zinc-400"}`}>
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-zinc-900 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] py-20 font-mono">
          <div className="container mx-auto max-w-6xl px-4">
            {/* Header de la sección */}
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-emerald-500">// enterprise_use_cases</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Augment Your Security Initiatives
              </h2>
              <p className="mt-2 text-xs text-zinc-400 max-w-2xl">
                Extend visibility, automation, and control across your entire digital infrastructure.
              </p>
            </div>

            {/* Grid iterado con diseño escalonado */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 pb-0 lg:pb-16">
              {USE_CASES.map((item, index) => {
                const IconComponent = item.icon;

                return (
                  <div
                    key={index}
                    className={`border border-zinc-800/80 bg-black p-5 space-y-3 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] ${item.translateClass}`}
                  >
                    <IconComponent className="size-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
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
              <GeoDistributionSection geoData={telemetryData.infrastructure.geoDistribution} isLoading={telemetryData ? false : true} />
              <TopWebServersSection webServers={telemetryData.technology.topWebServers} />
              <PublicTelemetrySection data={telemetryData} />
            </>
          ) : (
            <div className="text-center py-12 text-zinc-600 text-xs font-mono">
              &gt; TELEMETRY FEED SYNCHRONIZED / STANDBY FOR LIVE NODES.
            </div>
          )}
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