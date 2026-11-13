import Link from 'next/link';
import HomeNav from '@/components/home.tsx/Nav';
import Home, { Footer } from '../page';

export const metadata = {
    title: 'Terms of Service & Platform Disclaimer | RADAR',
    description: 'Terms of Service, Governance & Platform Disclaimer for RADAR ASM.',
};

export default function TermsPage() {
    return (
        <div className="min-h-screen w-full bg-[#f2f4f7] text-[#1a1f26] font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">

            <div className="fixed inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />


            <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
                {/* Header */}
                <div className="pb-8 mb-8">
                    <div className="text-xs font-bold text-[#2563eb] mb-2 uppercase tracking-wider">
                        Governance &amp; Compliance
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1f26] tracking-tight">
                        Terms of Service &amp; Platform Disclaimer
                    </h1>
                    <p className="mt-2 text-xs sm:text-sm text-[#73808c]">
                        Last updated: November 2026 • Release Stage: Enterprise Beta / Proof of Concept (PoC)
                    </p>
                </div>

                {/* Contenido Legal */}
                <div className="space-y-5 text-sm leading-relaxed text-[#475569]">
                    {/* Section 1 */}
                    <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <h2 className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3">
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                01
                            </span>
                            Platform Evaluation &amp; Service Scope
                        </h2>
                        <p>
                            This software (<strong>&quot;RADAR&quot;</strong>) is provided as an Attack Surface Management (ASM) and passive telemetry evaluation platform. It is designed for authorized security assessments, perimeter visibility, and defensive posture governance. Features and data schemas may evolve as part of active product development.
                        </p>
                    </section>

                    {/* Section 2 */}
                    <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <h2 className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3">
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                02
                            </span>
                            Authorization &amp; Permitted Defensive Use
                        </h2>
                        <p className="mb-3">
                            By initiating any perimeter discovery, OSINT correlation, or active infrastructure probe within RADAR, you explicitly represent and warrant that:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-[#475569] pl-2">
                            <li>
                                You are the authorized owner of the target domain and infrastructure, or hold explicit written authorization from the asset owner to perform security assessments.
                            </li>
                            <li>
                                Your use of the platform complies with all applicable local, national, and international cybersecurity and data protection regulations.
                            </li>
                            <li>
                                You will not utilize RADAR for unauthorized intrusion, disruptive probing, or denial-of-service activities.
                            </li>
                        </ul>
                    </section>

                    {/* Section 3 */}
                    <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <h2 className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3">
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                03
                            </span>
                            Disclaimer of Warranties
                        </h2>
                        <p>
                            THE PLATFORM IS PROVIDED <strong>&quot;AS IS&quot;</strong> AND <strong>&quot;AS AVAILABLE&quot;</strong>, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR COMPLETENESS OF TELEMETRY RESULTS. RADAR DOES NOT GUARANTEE UNINTERRUPTED MONITORING OR EXHAUSTIVE DETECTION OF ALL EXTERNAL EXPOSURES.
                        </p>
                    </section>

                    {/* Section 4 */}
                    <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <h2 className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3">
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                04
                            </span>
                            Limitation of Liability &amp; Operational Responsibility
                        </h2>
                        <p className="mb-3">
                            <strong className="text-[#1a1f26]">Operational Notice:</strong> Active network discovery modules generate standard protocol requests that may trigger telemetry alerts in target intrusion detection systems (IDS/IPS) or web application firewalls (WAF).
                        </p>
                        <p>
                            In no event shall the developers, maintainers, or affiliates of RADAR be liable for any direct, indirect, incidental, or consequential damages arising out of the use or inability to use the platform.
                        </p>
                    </section>

                    {/* Section 5 */}
                    <section className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <h2 className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3">
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                05
                            </span>
                            Acceptance of Terms
                        </h2>
                        <p>
                            By registering an account, authenticating into a workspace, or initiating any assessment workflow within RADAR, you confirm that you have read, understood, and agreed to abide by these governance terms in full.
                        </p>
                    </section>
                </div>

                {/* Footer Navigation */}
                <div className="mt-12 pt-6 border-t border-slate-200 flex items-center justify-between">
                    <Link
                        href="/"
                        className="text-xs font-medium text-[#2563eb] hover:text-blue-700 transition-colors flex items-center gap-1.5"
                    >
                        &larr; Return to Platform Overview
                    </Link>
                    <span className="text-xs text-[#73808c]">
                        RADAR Attack Surface Management &copy; {new Date().getFullYear()}
                    </span>
                </div>
            </main>
        </div>
    );
}