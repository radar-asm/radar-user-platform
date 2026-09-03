"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Terminal,
  Cpu,
  ArrowRight,
  Mail,
  ExternalLink,
  Layers,
  Database,
  Activity,
  Code2,
} from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import { GeoDistributionSection } from '@/components/map/homeGeo';
import { PublicTelemetrySection } from '@/components/telemetry/Telemetry';

async function fetchDeltaHomeData() {
  try {
    const res = await fetch("/api/homeDelta"); // Endpoint correcto de la API
    if (!res.ok) {
      return null;
    }
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (error) {
    console.error("Error al traer los datos al home:", error);
    return null;
  }
}
export default function Home() {

  // 2. Estado para almacenar la data y controlar el spinner/skeleton
  const [telemetryData, setTelemetryData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // 3. useEffect asegura que el fetch se ejecute UNA SOLA VEZ cuando el componente se monta en el cliente
  useEffect(() => {
    let isMounted = true;

    fetchDeltaHomeData().then((data) => {
      if (isMounted) {
        setTelemetryData(data);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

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

            <Button
              size="sm"
              onClick={() => (window.location.href = "/dashboard")}
              className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs"
            >
              Sign In <ArrowRight className="w-3 h-3 ml-1" />
            </Button>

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

          {/* Formulario de Live Demo Playground */}
          <div className="mt-10 max-w-lg mx-auto">
            <form
              className=""
            >
              <Button
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold h-11 px-5 transition-all shrink-0"
              >
                Sign In →
              </Button>
            </form>
          </div>
        </div>
      </header>

      <section className="py-12 space-y-12">
        {loading ? (
          <div className="text-center py-20 text-slate-500 text-sm font-mono animate-pulse">
            Loading
          </div>
        ) : telemetryData ? (
          <>
            <GeoDistributionSection geoData={telemetryData.infrastructure.geoDistribution} />
            <PublicTelemetrySection data={telemetryData} />
          </>
        ) : (
          <div className="text-center py-12 text-slate-600 text-xs font-mono">
            Error while loading.
          </div>
        )}
      </section>

      {/* --- FOOTER --- */}
      <footer className="border-t border-slate-900 bg-black text-slate-500 py-8 text-xs">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-400 text-sm tracking-wider uppercase">
              RADAR
            </span>
            <p className="mt-1">
              Technical Showcase • Desarrollado con Next.js, Bun y Tailwind CSS.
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