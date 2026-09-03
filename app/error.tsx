'use client';

import { useEffect } from 'react';

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
    useEffect(() => {
        // Podés loguear el error a un servicio externo (ej: Sentry) si lo usás
        console.error('[RADAR_CRITICAL_ERROR]:', error);
    }, [error]);

    return {
        /* Si lo ubicás en app/global-error.tsx requiere etiquetas <html> y <body> */
    };
}

// Componente reutilizable de Error (para error.tsx o global-error.tsx)
export function ErrorUI({ error, reset }: ErrorProps) {
    return (
        <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 selection:bg-red-500 selection:text-white">
            {/* Fondo con grilla Cyber/Radar */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

            <div className="relative z-10 max-w-xl w-full bg-slate-900/80 border border-red-500/30 rounded-xl p-8 backdrop-blur-md shadow-2xl shadow-red-950/20">
                {/* Header con indicador de fallo */}
                <div className="flex items-center space-x-3 mb-6 border-b border-slate-800 pb-4">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="text-xs font-mono font-bold tracking-widest text-red-400 uppercase">
                        System Fault // Exception Intercepted
                    </span>
                </div>

                {/* Título e ícono */}
                <div className="space-y-2 mb-6">
                    <h1 className="text-2xl font-mono font-bold text-slate-100 flex items-center gap-2">
                        <svg
                            className="w-7 h-7 text-red-500 shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                        Unexpected Engine Failure
                    </h1>
                    <p className="text-sm text-slate-400">
                        Se ha producido una excepción no controlada durante la ejecución del módulo. El flujo del sistema fue interrumpido de forma preventiva.
                    </p>
                </div>

                {/* Log/Digest de error */}
                {error.digest && (
                    <div className="mb-6 p-3 bg-slate-950 border border-slate-800 rounded font-mono text-xs text-slate-400 overflow-x-auto">
                        <span className="text-red-400">Error Digest:</span> {error.digest}
                    </div>
                )}

                {/* Acciones */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                        onClick={() => reset()}
                        className="flex-1 bg-red-600 hover:bg-red-500 text-white font-mono text-sm font-semibold py-2.5 px-4 rounded transition-colors duration-150 flex items-center justify-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Reintentar Ejecución
                    </button>

                    <a
                        href="/dashboard"
                        className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-sm font-semibold py-2.5 px-4 rounded transition-colors duration-150 text-center flex items-center justify-center"
                    >
                        Volver al Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}