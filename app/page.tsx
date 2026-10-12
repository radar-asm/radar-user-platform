import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Terminal } from "lucide-react";
import { GeoDistributionSection } from '@/components/map/homeGeo';
import { PublicTelemetrySection } from '@/components/telemetry/Telemetry';

import Link from 'next/link';
import { LoginButton } from './login/button';
import { headers } from 'next/headers';

export const dynamic = "force-dynamic";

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
  const telemetryData = await fetchDeltaHomeData();

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      <header className="p-y-4 relative overflow-hidden border-b border-slate-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 pt-6 pb-20">
        <nav className="container max-w-6xl mx-auto px-4 mb-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="font-bold text-slate-200 tracking-wider text-sm uppercase">
              RADAR
            </span>
            <Badge
              variant="outline"
              className="border-emerald-500/40 text-emerald-400 bg-emerald-500/10 text-[10px] ml-2"
            >
              Portfolio Demo
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Chmod351/radar-service"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
            >
              <Terminal className="w-4 h-4" />
              <span className="hidden sm:inline">Source Code</span>
            </a>

            {/* Componente de cliente o Link directo */}
            <LoginButton />
          </div>
        </nav>

        <div className="container max-w-6xl mx-auto px-4 text-center relative z-10">
          <Badge
            variant="outline"
            className="mb-4 border-amber-500/30 text-amber-400 bg-amber-500/5 px-3 py-1 font-mono text-xs"
          >
            Security Engineering Portfolio • Interactive Demo
          </Badge>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 max-w-4xl mx-auto leading-tight">
            Know what changed across your infrastructure.
          </h1>

          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
            RADAR turns repeated reconnaissance scans into a focused change log: new subdomains, service changes, and configuration drift, all in one place. Explore a working demo of live scan updates and organization-aware workflows.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold h-11 px-5 transition-all shrink-0"
            >
              <Link href="/dashboard" prefetch>Open the dashboard <span aria-hidden="true">→</span></Link>
            </Button>
            <Link
              href="/about"
              className="text-sm text-slate-300 transition-colors hover:text-amber-400"
            >
              How it was built
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-slate-800 bg-slate-950/70">
          <div className="container mx-auto max-w-6xl px-4 py-12 sm:py-16">
            <div className="mb-8 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-widest text-amber-400">What RADAR demonstrates</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-100 sm:text-3xl">
                From scan output to useful signal.
              </h2>
            </div>
            <div className="grid gap-8 border-t border-slate-800 pt-6 md:grid-cols-3 md:gap-10">
              <article>
                <p className="font-mono text-xs text-emerald-400">01 / Track change</p>
                <h3 className="mt-3 text-base font-semibold text-slate-100">See what is different</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Compare scan results over time and focus on newly discovered hosts, service availability, and configuration changes.
                </p>
              </article>
              <article>
                <p className="font-mono text-xs text-emerald-400">02 / Follow progress</p>
                <h3 className="mt-3 text-base font-semibold text-slate-100">Watch scans as they run</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Server-Sent Events stream scan updates into the interface, keeping long-running work visible without refreshing the page.
                </p>
              </article>
              <article>
                <p className="font-mono text-xs text-emerald-400">03 / Work in scope</p>
                <h3 className="mt-3 text-base font-semibold text-slate-100">Explore team workflows</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  See how organization membership and role-aware access shape a multi-tenant security dashboard.
                </p>
              </article>
            </div>
            <p className="mt-8 border-l-2 border-amber-500/60 pl-3 text-xs leading-relaxed text-slate-500">
              RADAR is a portfolio demo. Only scan systems you own or have explicit authorization to assess.
            </p>
          </div>
        </section>

        <section className="py-12 space-y-12">
          <div className="container mx-auto max-w-6xl px-4">
            <h2 className="mt-2 text-2xl font-semibold text-slate-100">A snapshot of RADAR in action.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              This snapshot summarizes observed hosts, security checks, and infrastructure changes. It helps teams spot exposed services and configuration drift early, then prioritize what to investigate.
            </p>
          </div>
          {telemetryData ? (
            <>
              <GeoDistributionSection geoData={telemetryData.infrastructure.geoDistribution} isLoading={false} />
              <PublicTelemetrySection data={telemetryData} />
            </>
          ) : (
            <div className="text-center py-12 text-slate-600 text-xs font-mono">
              Error while loading telemetry data.
            </div>
          )}
        </section>

        <section className="border-t border-slate-800 bg-slate-950/70">
          <div className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-400">FAQ</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-100 sm:text-3xl">
              Common questions
            </h2>
            <div className="mt-8 divide-y divide-slate-800 border-y border-slate-800">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  What does RADAR do?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  RADAR organizes reconnaissance results and highlights what changed between scans, helping teams notice newly discovered hosts, service changes, and configuration drift without comparing raw reports by hand.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  How does a RADAR scan work?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  Choose an in-scope domain and scan mode. RADAR streams progress as the scan runs, then makes the results available to review and compare with earlier observations.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  Can I scan my own infrastructure?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  Yes. Scan only assets you own or have explicit authorization to assess. Deep Scan is available for verified organizations; external targets are limited to OSINT mode in the demo.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  Can I use OSINT mode to scan anyone’s infrastructure?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  No. OSINT describes a reconnaissance mode, not permission to target systems. Keep scans within assets you own or have written authorization to assess, and follow applicable laws.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  What do the public metrics tell me?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  They summarize observed hosts, scan coverage, selected security checks, and detected changes. Treat them as a high-level snapshot for prioritizing review, not a complete security audit.
                </p>
              </details>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">
                  Is RADAR ready for production use?
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-emerald-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-400">
                  RADAR is a portfolio proof of concept intended to demonstrate security workflows and engineering decisions. Results may be incomplete, and availability can change while the project is under development.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900 bg-black text-slate-500 py-8 text-xs">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-400 text-sm tracking-wider uppercase">
              RADAR
            </span>
            <p className="mt-1">
              An infrastructure change-monitoring demo built with Next.js, Bun, and Tailwind CSS.
            </p>
          </div>
          <div className="flex gap-6">
            <a
              href="mailto:8634t0djp@mozmail.com"
              className="hover:text-slate-300 transition-colors"
            >
              Contact Me
            </a>
            <a
              href="https://github.com/Chmod351"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition-colors"
            >
              GitHub Profile
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}