import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Terminal, ShieldAlert, Cpu } from "lucide-react";
import { GeoDistributionSection } from '@/components/map/homeGeo';
import { PublicTelemetrySection } from '@/components/telemetry/Telemetry';

import Link from 'next/link';
import { LoginButton } from './login/button';
import { headers } from 'next/headers';
import { TopWebServersSection } from '@/components/telemetry/TopWebServerSection';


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
  console.log({ telemetryData })

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500 selection:text-black">
      {/* Terminal Grid Background Effect */}
      <header className="relative overflow-hidden border-b border-zinc-900 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] pt-6 pb-20">

        {/* Top Console Bar */}
        <nav className="container max-w-6xl mx-auto px-4 mb-16 flex items-center justify-between border border-zinc-800/80 bg-black/80 backdrop-blur px-4 py-3 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)]">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5 items-center">
              <div className="w-2.5 h-2.5 rounded-none bg-red-500/80" />
              <div className="w-2.5 h-2.5 rounded-none bg-yellow-500/80" />
              <div className="w-2.5 h-2.5 rounded-none bg-emerald-500/80" />
            </div>
            <div className="h-4 w-[1px] bg-zinc-800 mx-1" />
            <div className="flex items-center gap-2 font-mono">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-zinc-200 tracking-wider text-xs uppercase">
                RADAR // root@easm-core
              </span>
            </div>
            <Badge
              variant="outline"
              className="border-emerald-500/30 text-emerald-400 bg-emerald-500/5 text-[10px] ml-2 font-mono rounded-none"
            >
              v2.4_STABLE
            </Badge>
          </div>

          <div className="flex items-center gap-5 font-mono">
            <a
              href="https://github.com/Chmod351/radar-service"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
            >
              <span className="text-emerald-500">$</span>
              <span className="hidden sm:inline">git clone repository</span>
            </a>

            <LoginButton />
          </div>
        </nav>

        {/* Hero Section */}
        <div className="container max-w-5xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-6 border border-emerald-500/30 bg-emerald-500/5 px-4 py-1.5 font-mono text-xs text-emerald-400 tracking-widest uppercase">
            <span className="w-2 h-2 rounded-none bg-emerald-400 animate-pulse" />
            Continuous External Attack Surface Management
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.1] font-mono">
            MAP_SHADOW_IT <span className="text-emerald-500">::</span> DETECT_DRIFT
          </h1>

          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto font-mono leading-relaxed">
            &gt; Orchestrating distributed reconnaissance pipelines. Transforming raw infrastructure telemetry into actionable intelligence feeds and immutable change logs.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row font-mono">
            <Button
              asChild
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold h-12 px-8 transition-all rounded-none uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              <Link href="/dashboard" prefetch>&gt; Initialize Dashboard <span aria-hidden="true" className="ml-1">_</span></Link>
            </Button>
            <Link
              href="/about"
              className="text-xs text-zinc-400 transition-colors hover:text-emerald-400 border border-zinc-800 bg-black/50 h-12 px-6 flex items-center rounded-none"
            >
              cat ./architecture.md
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Core Capabilities - Terminal Block Style */}
        <section className="border-b border-zinc-900 bg-black py-16">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="mb-10 font-mono">
              <p className="text-xs uppercase tracking-widest text-emerald-500">// system_capabilities</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl font-mono">
                Engineered for total asset visibility.
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="font-mono text-xs text-emerald-400 mb-3">[MOD_01] // ENUM_ENGINE</p>
                <h3 className="text-base font-bold text-white font-mono">Automated Subdomain Recon</h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400 font-mono">
                  Continuous polling and execution of modular worker pipelines to expose shadow assets and untracked perimeter endpoints.
                </p>
              </article>

              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="font-mono text-xs text-emerald-400 mb-3">[MOD_02] // STREAM_SSE</p>
                <h3 className="text-base font-bold text-white font-mono">Live Telemetry Feeds</h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400 font-mono">
                  Worker processes stream live execution state directly to the control plane via Server-Sent Events, bypassing polling overhead.
                </p>
              </article>

              <article className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative group hover:border-emerald-500/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="font-mono text-xs text-emerald-400 mb-3">[MOD_03] // SEC_HMAC</p>
                <h3 className="text-base font-bold text-white font-mono">Encrypted Command Dispatch</h3>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400 font-mono">
                  API-to-worker dispatch secured entirely through timestamped HMAC-SHA256 signatures and strict multi-tenant boundaries.
                </p>
              </article>
            </div>


          </div>
        </section>

        {/* Telemetry Section */}
        <section className="py-16 space-y-12 bg-[#050505]">
          <div className="container mx-auto max-w-6xl px-4 font-mono">
            <p className="text-xs text-emerald-500 uppercase tracking-widest">// live_feed</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Global Infrastructure Telemetry.</h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-400">
              Real-time visualization of evaluated nodes, active security checks, and cross-border configuration baselines handled by the platform engine.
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

        {/* FAQ Section */}
        <section className="border-t border-zinc-900 bg-black py-16">
          <div className="container mx-auto max-w-4xl px-4 font-mono">
            <p className="text-xs uppercase tracking-widest text-emerald-500">// documentation</p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Technical Specifications & FAQ
            </h2>
            <div className="mt-8 divide-y divide-zinc-900 border-y border-zinc-900">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; What architectural pattern does RADAR use?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400 font-mono">
                  RADAR is built on a distributed microservice architecture utilizing a Next.js control plane, a high-performance Bun/TypeScript API backend, and isolated containerized worker nodes communicating through secure channels.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; How are scan jobs executed securely?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400 font-mono">
                  Commands sent from the core API to worker nodes are signed with timestamped HMAC-SHA256 headers to prevent replay attacks and unauthorized payload injections.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; Can the platform integrate external security tools?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400 font-mono">
                  Yes. Workers natively coordinate binaries and scripts such as Subfinder, Assetfinder, dnsx, and Nmap inside containerized isolation boundaries.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-xs font-bold text-zinc-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  &gt; What compliance or authorization models are enforced?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-xs leading-relaxed text-zinc-400 font-mono">
                  Multi-tenant RBAC limits asset views and action dispatches strictly to verified organizational scopes and explicit permissions.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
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