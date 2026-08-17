export default function AboutPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-8 font-mono text-zinc-300">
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
                        Las herramientas tradicionales de reconocimiento (OSINT, Nmap, Masscan) generan volúmenes masivos de datos estáticos. Auditores y equipos de Red Team sufren de <strong className="text-zinc-200">fatiga cognitiva</strong> al intentar identificar mutaciones críticas en la infraestructura sobre reportes de miles de líneas.
                    </p>
                </div>

                <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                    <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            // The Differential Approach
                    </h2>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                        RADAR abstrae el ruido centrándose exclusivamente en los <strong className="text-zinc-200">Deltas (mutaciones de estado)</strong>. Analiza en tiempo real qué subdominios aparecieron, qué servicios cayeron y qué configuraciones HTTP o puertos cambiaron entre iteraciones de escaneo.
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
                            Aislamiento estricto de datos por tenant mediante RBAC relacional (<code className="text-amber-500/80">tenant_organizations</code>) a nivel de base de datos para prevenir fugas de alcance entre auditorías.
                        </p>
                    </div>

                    <div className="space-y-1">
                        <span className="text-zinc-200 font-semibold block">02. State Diffing Engine</span>
                        <p className="text-zinc-500 text-[11px] leading-normal">
                            Motor de comparación en $O(N)$ optimizado que calcula diferencias sobre estructuras jerárquicas (IPs, FQDNs, Open Ports, HTTP Headers) sin sobrecargar la persistencia.
                        </p>
                    </div>

                    <div className="space-y-1">
                        <span className="text-zinc-200 font-semibold block">03. Domain Scope Precision</span>
                        <p className="text-zinc-500 text-[11px] leading-normal">
                            Manejo estricto de dominios raíz y subdominios anidados para prevenir colisiones entre objetivos durante la ingesta.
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
        </div>
    );
}