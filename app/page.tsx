"use client";

import React, { useState } from "react";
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

export default function Home() {
  const [domain, setDomain] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState("");

  const handleLiveDemoScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;

    setIsScanning(true);

    const steps = [
      "Iniciando socket / SSE conexión con el backend (Bun)...",
      "Ejecutando resolución DNS y enumeración en paralelo...",
      "Indexando puertos activos y estructurando payload TanStack...",
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setScanStep(step);
        if (index === steps.length - 1) {
          setTimeout(() => {
            setIsScanning(false);
            // Redirigir directamente al Dashboard de la demo con el target cargado
            window.location.href = `/dashboard?target=${encodeURIComponent(domain)}`;
          }, 1200);
        }
      }, (index + 1) * 1000);
    });
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* --- HERO SECTION --- */}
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
              href="https://github.com/tu-usuario/tu-repo" // 👈 Poné tu repo acá
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
            >
              <Terminal className="w-4 h-4" />
              <span className="hidden sm:inline">Código Fuente</span>
            </a>
            <Button
              size="sm"
              onClick={() => (window.location.href = "/dashboard")}
              className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs"
            >
              Ingresar al App <ArrowRight className="w-3 h-3 ml-1" />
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
            Plataforma de Reconocimiento y Monitoreo de Infraestructura en Tiempo Real
          </h1>

          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
            Demostración técnica de un motor de escaneo asíncrono con streaming Server-Sent Events (SSE), reactividad en cliente y gestión de estado avanzada.
          </p>

          {/* Formulario de Live Demo Playground */}
          <div className="mt-10 max-w-lg mx-auto">
            <form
              onSubmit={handleLiveDemoScan}
              className="flex flex-col sm:flex-row gap-2 bg-slate-900/80 p-2 rounded-xl border border-slate-800"
            >
              <Input
                type="text"
                placeholder="Ingresá un dominio de prueba (ej: example.com)"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={isScanning}
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-emerald-500 h-11"
              />
              <Button
                type="submit"
                disabled={isScanning}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold h-11 px-5 transition-all shrink-0"
              >
                {isScanning ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full" />
                    Procesando...
                  </span>
                ) : (
                  "Probar en Vivo"
                )}
              </Button>
            </form>

            {/* Animación de Carga de la Demo */}
            {isScanning && (
              <div className="mt-4 p-4 bg-slate-900/90 border border-slate-800 rounded-lg text-left">
                <p className="text-xs font-mono text-emerald-400 animate-pulse">
                  {scanStep}
                </p>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full animate-pulse rounded-full w-3/4" />
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* --- SECCIÓN ARQUITECTURA TÉCNICA (Sustituye a los Casos de Uso) --- */}
      <section className="py-20 bg-black container max-w-6xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold tracking-tight">
            Decisiones de Arquitectura e Ingeniería
          </h2>
          <p className="text-slate-400 mt-2 max-w-xl mx-auto">
            Diseñado para manejar alto flujo I/O en tiempo real con bajo consumo de memoria.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tarjeta 1: Streaming SSE */}
          <Card className="bg-slate-900/60 border-slate-800 text-slate-100">
            <CardHeader>
              <Activity className="w-8 h-8 text-emerald-400 mb-2" />
              <CardTitle className="text-xl">Server-Sent Events (SSE)</CardTitle>
              <CardDescription className="text-slate-400">
                Streaming unidireccional de baja latencia.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              Comunicación constante entre el motor de escaneo y el cliente Next.js sin el overhead de conexiones bi-direccionales de WebSockets.
            </CardContent>
          </Card>

          {/* Tarjeta 2: Bun Runtime & Parallel Processing */}
          <Card className="bg-slate-900/60 border-slate-800 text-slate-100">
            <CardHeader>
              <Cpu className="w-8 h-8 text-amber-400 mb-2" />
              <CardTitle className="text-xl">Bun Async Backend</CardTitle>
              <CardDescription className="text-slate-400">
                Concurrencia nativa a nivel de sistema.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              Resolución de subdominios y escaneo de puertos ejecutados en paralelo.
            </CardContent>
          </Card>

          {/* Tarjeta 3: React Table & Drag-and-Drop */}
          <Card className="bg-slate-900/60 border-slate-800 text-slate-100">
            <CardHeader>
              <Layers className="w-8 h-8 text-blue-400 mb-2" />
              <CardTitle className="text-xl">TanStack Table & DnD Kit</CardTitle>
              <CardDescription className="text-slate-400">
                UI reactiva y ordenamiento dinámico.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              Renderizado eficiente de datos estructurados, drag-and-drop vertical seguro con DnD Kit y vistas detalladas por drawer.
            </CardContent>
          </Card>
        </div>
      </section>

      {/* --- SECCIÓN RECRUITER / CALL TO ACTION DE CONTRATACIÓN (Sustituye a Precios) --- */}
      <section className="py-16 bg-slate-950 border-t border-b border-slate-900 container max-w-6xl mx-auto px-4">
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 p-8 sm:p-12 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left">
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
              Disponible para Incorporación Inmediata
            </Badge>
            <h3 className="text-2xl sm:text-3xl font-bold text-white">
              ¿Buscás un Desarrollador Fullstack ?
            </h3>
            <p className="text-slate-400 text-sm max-w-xl">
              Passionate Full-Stack developer with 2 years of experience.
              Recognized for attention to detail and a commitment to surpassing client expectations. A quick learner dedicated to delivering high-quality work.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
            <Button
              onClick={() => (window.location.href = "mailto:tu-email@gmail.com")} // 👈 Tu mail
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 h-12"
            >
              <Mail className="w-4 h-4 mr-2" />
              Contactar por Email
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                window.open("https://github.com/tu-usuario/tu-repo", "_blank")
              }
              className="border-slate-700 hover:bg-slate-800 text-slate-200 h-12"
            >
              <Code2 className="w-4 h-4 mr-2" />
              Ver Código en GitHub
            </Button>
          </div>
        </div>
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
              href="mailto:tu-email@gmail.com"
              className="hover:text-slate-300 transition-colors"
            >
              Contacto Directo
            </a>
            <a
              href="https://github.com/tu-usuario"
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