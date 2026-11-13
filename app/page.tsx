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
  ArrowRight,
  CheckCircle2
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
    title: "Continuous Surface Mapping",
    description: "Discover root domains, subdomains, and cloud-hosted endpoints across your external digital footprint automatically.",
    icon: Search,
    highlighted: false,
  },
  {
    stage: "[STAGE_02] // INVENTORY",
    title: "Automated Fingerprinting",
    description: "Identify underlying web servers, edge CDNs, TLS configurations, and HTTP response behaviors without disrupting production.",
    icon: CpuIcon,
    highlighted: false,
  },
  {
    stage: "[STAGE_03] // ASSESSMENT",
    title: "Drift & Change Detection",
    description: "Track baseline deltas across every audit cycle—highlighting newly spun-up hosts, IP migrations, or decommissioned assets.",
    icon: Network,
    highlighted: false,
  },
  {
    stage: "[STAGE_04] // VALIDATION",
    title: "CVE & Header Correlation",
    description: "Cross-reference detected software stacks and missing security headers against known vulnerability advisories.",
    icon: ShieldAlert,
    highlighted: false,
  },
  {
    stage: "[STAGE_05] // DRIFT_TRACKING",
    title: "Risk Prioritization",
    description: "Filter out low-impact noise and surface high-priority exposures requiring immediate engineering isolation.",
    icon: FileText,
    highlighted: false,
  },
  {
    stage: "[STAGE_06] // AI_REMEDIATION",
    title: "Executive Reporting",
    description: "Deliver clear posture summaries and auditable change histories tailored for CISOs, CTOs, and compliance stakeholders.",
    icon: Sparkles,
    highlighted: true,
  },
] as const;

const USE_CASES = [
  {
    title: "Shadow IT Visibility",
    description: "Uncover forgotten marketing microsites, staging environments, and unmonitored cloud subdomains.",
    icon: ShieldCheck,
    translateClass: "",
  },
  {
    title: "Rapid Security Audits",
    description: "Establish an accurate external asset inventory in minutes rather than weeks of manual discovery.",
    icon: Activity,
    translateClass: "",
  },
  {
    title: "Vendor & Perimeter Drift",
    description: "Receive clear visibility whenever DNS records, hosting providers, or edge certificates change.",
    icon: Target,
    translateClass: "",
  },
  {
    title: "Actionable Remediation",
    description: "Provide developers with exact host metadata, missing headers, and clear remediation context.",
    icon: Layers,
    translateClass: "",
  },
] as const;


export default async function Home() {
  return (
    <div className="min-h-screen bg-[#f2f4f7] text-[#1a1f26] font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Fondo sutil de puntos (Dot Grid) */}
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

      {/* HEADER & HERO SECTION */}
      <header className="relative z-10 pt-6 pb-20 border-b border-slate-200/80">
        {/* Hero Headline */}
        <div className="container max-w-5xl mx-auto px-4 text-center relative z-10 mt-12">
          <div className="inline-flex items-center gap-2 mb-6 border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 rounded-full text-xs font-medium text-blue-600 tracking-wide uppercase">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            Continuous Attack Surface Management
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#1a1f26] max-w-4xl mx-auto leading-[1.1]">
            Preemptive Exposure Management & <span className="text-[#2563eb]">Drift Detection</span>
          </h1>

          <p className="mt-6 text-sm sm:text-lg text-[#475569] max-w-2xl mx-auto leading-relaxed">
            Gain continuous external perimeter visibility, uncover shadow IT assets, and correlate emerging exposures before attackers exploit them—without deploying intrusive agents.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <div className='w-xs'>
              <Action />
            </div>
            <Link
              href="/signup?type=enterprise"
              className="text-sm font-medium text-[#1a1f26] w-xs items-center justify-center transition-colors hover:text-blue-600 border border-slate-300 bg-white shadow-sm h-10 px-6 flex items-center rounded-xl"
            >
              Explore Platform
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm text-[#73808c]">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              Zero-agent passive reconnaissance
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              Authorized domain ownership governance
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              Built for CISOs, SecOps & Auditors
            </span>
          </div>

          {/* Mini Mockup Preview */}
          <div className="mt-16 border border-slate-200/80 bg-white/90 backdrop-blur rounded-2xl shadow-xl shadow-slate-200/50 p-4 max-w-4xl mx-auto text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                <div className="w-3 h-3 rounded-full bg-green-400/80" />
                <span className="text-xs text-slate-400 ml-2 font-mono">Workspace Preview • acme-enterprise.com</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[11px] bg-slate-100 text-slate-700 px-3 py-1 rounded-lg font-medium">Perimeter Drift View</span>
                <span className="text-[11px] text-slate-500 px-3 py-1">Security Posture Gaps</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Perimeter Exposure Rating</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xl font-bold text-slate-800">Controlled</span>
                  <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-md font-medium">94% Verified</span>
                </div>
              </div>
              <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Recent Configuration Drift</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xl font-bold text-slate-800">2 Changes</span>
                  <span className="text-xs bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-md font-medium">Review Recommended</span>
                </div>
              </div>
              <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Continuous Monitoring</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xl font-bold text-slate-800">Active</span>
                  <span className="text-xs bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-md font-medium">Automated Baseline</span>
                </div>
              </div>
            </div>

            <div className="border border-slate-100 rounded-xl p-3 bg-white">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-700">Automated Baseline Delta Log (Illustrative Example)</span>
                <span className="text-[10px] text-slate-400">No raw client data exposed publicly</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded font-medium">Discovered</span>
                    <span className="font-mono text-slate-600">staging-portal.acme-enterprise.com</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">Identified via Certificate Transparency • TLS 1.3 Verified</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded font-medium">Modified</span>
                    <span className="font-mono text-slate-600">api.acme-enterprise.com</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">Edge CDN policy updated • Missing CSP header flagged</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </header>

      <main className="relative z-10">

        {/* OPERATING MODEL / PIPELINE SECTION */}
        <section className="border-b border-slate-200/80 bg-white/60 backdrop-blur py-20">
          <div className="container mx-auto max-w-6xl px-4">
            {/* Header de la sección */}
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-blue-600 font-semibold">// How Radar Works</p>
              <h2 className="mt-2 text-2xl font-bold text-[#1a1f26] sm:text-3xl">
                Continuous Exposure Mitigation Loop
              </h2>
              <p className="mt-2 text-sm text-[#475569] max-w-2xl leading-relaxed">
                A structured, repeatable lifecycle designed to replace ad-hoc spreadsheets with continuous perimeter governance.
              </p>
            </div>

            {/* Grid iterado dinámicamente */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PIPELINE_STEPS.map((step, index) => {
                const IconComponent = step.icon;

                return (
                  <article
                    key={index}
                    className={`p-6 relative group transition-all rounded-2xl bg-white border ${step.highlighted
                      ? "border-blue-500/40 shadow-lg shadow-blue-500/5"
                      : "border-slate-200/80 shadow-sm hover:border-blue-500/40 hover:shadow-md"
                      }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                        <IconComponent className="size-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-400">STEP {String(index + 1).padStart(2, '0')}</span>
                    </div>

                    <h3 className="text-base font-bold text-[#1a1f26]">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-xs text-[#475569] leading-relaxed">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/80 py-20">
          <div className="container mx-auto max-w-6xl px-4">
            {/* Header de la sección */}
            <div className="mb-12">
              <p className="text-xs uppercase tracking-widest text-blue-600 font-semibold">// Strategic Outcomes</p>
              <h2 className="mt-2 text-2xl font-bold text-[#1a1f26] sm:text-3xl">
                Augment Your Security Initiatives
              </h2>
              <p className="mt-2 text-sm text-[#475569] max-w-2xl">
                Empower security engineering and leadership with clarity over what is exposed to the public internet.
              </p>
            </div>

            {/* Grid iterado con diseño escalonado */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 pb-0">
              {USE_CASES.map((item, index) => {
                const IconComponent = item.icon;

                return (
                  <div
                    key={index}
                    className="border border-slate-200/80 bg-white rounded-2xl p-6 space-y-3 shadow-sm transition-all duration-300 hover:border-blue-500/40 hover:shadow-md"
                  >
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 w-fit">
                      <IconComponent className="size-5" />
                    </div>
                    <h3 className="text-sm font-bold text-[#1a1f26]">{item.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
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
      </main>
    </div>
  );
}


export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-500 py-14 text-xs font-sans">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-slate-100">
          {/* Columna 1: Marca & Descripción */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="size-7 rounded-lg bg-[#2563eb] flex items-center justify-center text-white">
                <ShieldCheck className="size-4" />
              </div>
              <span className="font-black text-[#1a1f26] tracking-wider uppercase text-sm">
                RADAR
              </span>
              <span className="text-[10px] font-mono font-semibold bg-blue-50 text-[#2563eb] border border-blue-200/80 px-1.5 py-0.5 rounded">
                ASM
              </span>
            </Link>
            <p className="text-[#73808c] leading-relaxed">
              Continuous Attack Surface Management &amp; Exposure Governance platform built for SecOps teams and independent security auditors.
            </p>
            <p className="text-[11px] font-mono text-slate-400 pt-1">
              Next.js • Bun • Docker • TypeScript
            </p>
          </div>

          {/* Columna 2: Plataforma */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1a1f26] uppercase tracking-wider text-[11px]">
              Platform
            </h3>
            <ul className="space-y-2.5 text-[#475569]">
              <li>
                <Link href="/" className="hover:text-[#2563eb] transition-colors">
                  Platform Overview
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#2563eb] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#2563eb] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-[#2563eb] transition-colors">
                  Create Free Workspace
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Governance & Access */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1a1f26] uppercase tracking-wider text-[11px]">
              Governance &amp; Scopes
            </h3>
            <ul className="space-y-2.5 text-[#475569]">
              <li>
                <Link href="/terms" className="hover:text-[#2563eb] transition-colors">
                  Terms of Service &amp; Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/signup?type=enterprise" className="hover:text-[#2563eb] transition-colors">
                  Enterprise Organization Scope
                </Link>
              </li>
              <li>
                <Link href="/signup?type=analyst" className="hover:text-[#2563eb] transition-colors">
                  MSSP &amp; Security Auditor Access
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Engineering */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1a1f26] uppercase tracking-wider text-[11px]">
              Engineering
            </h3>
            <ul className="space-y-2.5 text-[#475569]">
              <li>
                <a
                  href="https://github.com/Chmod351/radar-service"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#2563eb] transition-colors"
                >
                  GitHub Repository
                </a>
              </li>
              <li>
                <a
                  href="mailto:8634t0djp@mozmail.com"
                  className="hover:text-[#2563eb] transition-colors"
                >
                  Contact Engineering
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[#73808c]">
          <p>
            &copy; {new Date().getFullYear()} RADAR Attack Surface Management. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Telemetry &amp; Discovery Engine Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}