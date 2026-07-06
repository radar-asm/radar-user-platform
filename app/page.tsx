"use client"
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Terminal, ShieldAlert, Cpu, CheckCircle2, Search, ArrowRight, Lock, Building, Zap } from "lucide-react";

export default function Home() {
  const [domain, setDomain] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [showTeaser, setShowTeaser] = useState(false);

  const handleFakeScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setIsScanning(true);
    setShowTeaser(false);
    
    // Simulación de fases de escaneo para generar engagement/curiosidad
    const steps = [
      "Fase 1: Extrayendo registros DNS...",
      "Fase 2: Enumerando subdominios en paralelo...",
      "Fase 3: Analizando puertos expuestos preliminares..."
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setScanStep(step);
        if (index === steps.length - 1) {
          setTimeout(() => {
            setIsScanning(false);
            setShowTeaser(true);
          }, 1500);
        }
      }, (index + 1) * 1200);
    });
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* --- HERO SECTION --- */}
    <header className="relative overflow-hidden border-b border-slate-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 pt-6 pb-24 lg:pb-32">      <nav className="container max-w-6xl mx-auto px-4 mb-16 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
        <Terminal className="w-4 h-4 text-emerald-400" />
      </div>
      <span className="font-bold text-slate-200 tracking-wider text-sm uppercase">RADAR</span>
    </div>
    
    <div className="flex items-center gap-6">
      <a href="features" className="text-xs text-slate-400 hover:text-slate-200 transition-colors hidden sm:block">Funcionalidades</a>
      <a href="pricing" className="text-xs text-slate-400 hover:text-slate-200 transition-colors hidden sm:block">Precios</a>
         <a href="signup" className="text-xs text-slate-400 hover:text-slate-200 transition-colors hidden sm:block">Registrarse</a>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => window.location.href = '/login'}
        className="text-slate-400 hover:text-slate-100 hover:bg-slate-900 text-xs font-medium"
      >
        Iniciar Sesión
      </Button>
    </div>
  </nav>
        <div className="container max-w-6xl mx-auto px-4 text-center relative z-10">
          <Badge variant="outline" className="mb-4 border-emerald-500/30 text-emerald-400 bg-emerald-500/5 px-3 py-1">
            <Terminal className="w-3.5 h-3.5 mr-2 inline" /> Motor OSINT en paralelo activo
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 max-w-3xl mx-auto leading-tight">
            Descubre la superficie de ataque de tu empresa antes que un atacante
          </h1>
          
          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
            Escaneos OSINT automáticos y reconocimiento en paralelo. Mapea subdominios, DNS y puertos abiertos en minutos, sin configuraciones complejas.
          </p>

          {/* Formulario de Escáner Falso/Parcial */}
          <div className="mt-10 max-w-md mx-auto">
            {!showTeaser ? (
              <form onSubmit={handleFakeScan} className="flex flex-col sm:flex-row gap-2">
                <Input 
                  type="text" 
                  placeholder="Introduce el dominio (ej: miempresa.com)" 
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  disabled={isScanning}
                  className="bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-emerald-500 h-12"
                />
                <Button 
                  type="submit" 
                  disabled={isScanning}
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold h-12 px-6 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  {isScanning ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full"></span>
                      Escaneando...
                    </span>
                  ) : "Iniciar Escaneo"}
                </Button>
              </form>
            ) : null}

            {/* Animación de Carga */}
            {isScanning && (
              <div className="mt-4 p-4 bg-slate-900/50 border border-slate-800 rounded-lg text-left">
                <p className="text-xs font-mono text-emerald-400 animate-pulse">{scanStep}</p>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full animate-infinite-loading rounded-full"></div>
                </div>
              </div>
            )}

            {/* Gancho / Teaser Anti-Abuso post-escaneo */}
            {showTeaser && (
              <div className="mt-4 p-6 bg-slate-900 border border-amber-500/30 rounded-xl text-left bg-gradient-to-br from-slate-900 to-amber-950/20 shadow-xl">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">¡Resultados preliminares encontrados para {domain}!</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Hemos detectado <span className="text-amber-400 font-bold">múltiples subdominios</span> y <span className="text-amber-400 font-bold">puertos sospechosos</span> expuestos en este activo.
                    </p>
                    
                    {/* Lista borrosa simulando datos */}
                    <div className="mt-3 space-y-1.5 opacity-30 select-none blur-[2px] font-mono text-[11px]">
                      <div>[+] vpn.{domain} - IP Expuesta (Puerto 443 open)</div>
                      <div>[+] staging.{domain} - Registro DNS detectado</div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-400">Regístrate para ejecutar el escaneo profundo </span>
                      <Button size="sm" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium text-xs gap-1">
                        Ver reporte completo <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* --- SECCIÓN CASOS DE USO (3 PÚBLICOS) --- */}
      <section className="py-24 bg-black container max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Diseñado para la velocidad. Construido para la precisión.</h2>
          <p className="text-slate-400 mt-2 max-w-xl mx-auto">Una sola interfaz, tres formas distintas de explotar la inteligencia de fuentes abiertas.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tarjeta 1: Empresas */}
          <Card className="bg-slate-900 border-slate-800 text-slate-100 hover:border-slate-700 transition-colors">
            <CardHeader>
              <Building className="w-8 h-8 text-emerald-500 mb-2" />
              <CardTitle className="text-xl">Para Empresas</CardTitle>
              <CardDescription className="text-slate-400">Protege tu infraestructura shadow IT.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              Monitorea activos que tus desarrolladores u operadores olvidaron en producción. Encuentra subdominios obsoletos, buckets expuestos y credenciales indexadas antes de que lo haga un atacante.
            </CardContent>
          </Card>

          {/* Tarjeta 2: Consultoras */}
          <Card className="bg-slate-900 border-slate-800 text-slate-100 hover:border-slate-700 transition-colors">
            <CardHeader>
              <Zap className="w-8 h-8 text-blue-500 mb-2" />
              <CardTitle className="text-xl">Para Consultoras</CardTitle>
              <CardDescription className="text-slate-400">Automatiza la fase de reconocimiento.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              Optimiza tus auditorías de ciberseguridad y Pentests. Ahorra horas persiguiendo subdominios manualmente con scripts que se rompen en la nube. Ejecuta escaneos masivos en paralelo listos para auditar.
            </CardContent>
          </Card>

          {/* Tarjeta 3: Investigadores OSINT */}
          <Card className="bg-slate-900 border-slate-800 text-slate-100 hover:border-slate-700 transition-colors">
            <CardHeader>
              <Cpu className="w-8 h-8 text-purple-500 mb-2" />
              <CardTitle className="text-xl">Para Investigadores e Independentes</CardTitle>
              <CardDescription className="text-slate-400">Velocidad extrema sin configuraciones.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 leading-relaxed">
              El poder del reconocimiento masivo en la nube por el precio de una suscripción básica. Lanza tus tareas de Bug Bounty sin consumir los recursos de tu propia máquina ni configurar complejas APIs externas.
            </CardContent>
          </Card>
        </div>
      </section>

      {/* --- SECCIÓN PRECIOS (PRICING) --- */}
      <section className="py-24 bg-black  border-t border-b border-slate-900 container max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Planes claros. Sin contratos abusivos.</h2>
          <p className="text-slate-400 mt-2">La potencia del reconocimiento corporativo accesible para todos.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Plan Free */}
          <Card className="bg-grey-950 border-slate-800 text-slate-100 relative flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-lg">Plan Free</CardTitle>
              <CardDescription className="text-slate-400">Para probar el motor en entornos controlados.</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-sm text-slate-500"> / siempre</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Hasta 3 objetivos (dominios) al mes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Límite de 100 subdominios por escaneo</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Sin escaneo profundo de puertos </span>
              </div>
            </CardContent>
            <CardFooter className="pt-6">
              <Button variant="outline" className="w-full border-slate-800 hover:bg-slate-900 text-slate-100">Crear cuenta gratis</Button>
            </CardFooter>
          </Card>

          {/* Plan Pro */}
          <Card className="bg-gray-950 border-emerald-500/50 text-slate-100 relative flex flex-col justify-between shadow-2xl shadow-emerald-950/20">
            <div className="absolute top-3 right-4">
              <Badge className="bg-emerald-600 text-slate-950 font-bold hover:bg-emerald-600">RECOMENDADO</Badge>
            </div>
            <CardHeader>
              <CardTitle className="text-lg">Plan Pro</CardTitle>
              <CardDescription className="text-slate-400">Para auditores e infraestructura en crecimiento.</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-extrabold">$29</span>
                <span className="text-sm text-slate-500"> / mes</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-medium">Objetivos ilimitados</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Motor en paralelo sin límite de subdominios</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Escaneo profundo de puertos e infraestructura</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Exportación de reportes preliminares</span>
              </div>
            </CardContent>
            <CardFooter className="pt-6">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold">Adquirir Plan Pro</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="border-t border-slate-900 bg-grey-950 text-slate-500 py-8 text-xs">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-400 text-sm tracking-wider uppercase">RADAR</span>
            <p className="mt-1">© {new Date().getFullYear()} Radar OSINT. Todos los derechos reservados.</p>
          </div>
          <div className="flex gap-6">
            <a href="#terms" className="hover:text-slate-300 transition-colors">Términos de Servicio</a>
            <a href="#privacy" className="hover:text-slate-300 transition-colors">Política de Privacidad</a>
            <a href="#osint-policy" className="hover:text-slate-300 transition-colors">Uso Responsable</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
