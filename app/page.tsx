import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Terminal, ArrowRight } from "lucide-react";
import { GeoDistributionSection } from '@/components/map/homeGeo';
import { PublicTelemetrySection } from '@/components/telemetry/Telemetry';

import Link from 'next/link';
import { LoginButton } from './login/button';

export const dynamic = "force-dynamic";

// Petición directa ejecutada ÚNICAMENTE en el servidor
async function fetchDeltaHomeData() {
  try {
    // Si tenés una función directa de DB o servicio (ej: `getDeltaData()`), llamala directamente acá.
    // Si preferís usar fetch a tu propio endpoint, usá una URL absoluta:
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/homeDelta`, {
      cache: 'no-store' // O { revalidate: 60 } según tu estrategia de caching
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
      <header className="relative overflow-hidden border-b border-slate-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 pt-6 pb-20">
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
            Fullstack Tech Showcase • Next.js + Bun + SSE + SQLite
          </Badge>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 max-w-4xl mx-auto leading-tight">
            Real-Time Infrastructure Reconnaissance & Monitoring Platform
          </h1>

          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
            High-performance asynchronous scanning engine with Server-Sent Events (SSE) streaming, network state drift detection, and reactive state management.
          </p>

          <div className="mt-10 max-w-lg mx-auto">
            <Button
              asChild
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold h-11 px-5 transition-all shrink-0"
            >
              <Link href="/dashboard">Sign In →</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="py-12 space-y-12">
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

      <footer className="border-t border-slate-900 bg-black text-slate-500 py-8 text-xs">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-400 text-sm tracking-wider uppercase">
              RADAR
            </span>
            <p className="mt-1">
              Technical Showcase • Built with Next.js, Bun, and Tailwind CSS.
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