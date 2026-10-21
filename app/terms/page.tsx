import Link from 'next/link';

export const metadata = {
    title: 'Terms of Service & Disclaimer | Radar',
    description: 'Proof of Concept Terms of Service and Liability Disclaimer for Radar.',
};

export default function TermsPage() {
    return (
        <div className="min-h-screen w-full bg-slate-950 text-slate-300 font-sans selection:bg-cyan-500 selection:text-slate-950">
            {/* Fondo con grilla Cyber/Radar */}
            <div className="fixed inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

            <main className="relative z-10 max-w-4xl mx-auto px-6 py-16">
                {/* Header */}
                <div className="border-b border-slate-800 pb-8 mb-10">
                    <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 mb-3 uppercase tracking-wider">
                        <span>Radar CyberSecurity Platform</span>
                        <span>//</span>
                        <span>Legal Disclaimer</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-mono font-bold text-slate-100 tracking-tight">
                        Terms of Service & Demo Disclaimer
                    </h1>
                    <p className="mt-2 text-sm text-slate-400 font-mono">
                        Last modified: September 2026 | Status: Proof of Concept (PoC)
                    </p>
                </div>

                {/* Contenido Legal */}
                <div className="space-y-8 text-sm leading-relaxed text-slate-300">
                    {/* Section 1 */}
                    <section className="bg-slate-900/40 border border-slate-800/80 rounded-none p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-mono font-semibold text-slate-100 mb-3 flex items-center gap-2">
                            <span className="text-cyan-400">01.</span> Proof of Concept (PoC) Nature
                        </h2>
                        <p>
                            This software (<strong>`&quot:`Radar`&quot:`</strong>) is provided strictly as a experimental Demonstration, Beta Test, and Proof of Concept (PoC). It is designed solely for technical evaluation, security testing, and demonstration of capability. The system is under active development, subject to frequent updates, schema changes, and service interruptions without prior notice.
                        </p>
                    </section>

                    {/* Section 2 */}
                    <section className="bg-slate-900/40 border border-slate-800/80 rounded-none p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-mono font-semibold text-slate-100 mb-3 flex items-center gap-2">
                            <span className="text-cyan-400">02.</span> Authorization & Permitted Use
                        </h2>
                        <p className="mb-3">
                            By initiating any security assessment, OSINT recon, or active scanning module within Radar, you explicitly represent and warrant that:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-slate-400 pl-2">
                            <li>
                                You are the authorized owner of the target domain/IP infrastructure, or you have obtained explicit, written authorization from the owner to perform security testing.
                            </li>
                            <li>
                                Your use of the platform complies with all applicable local, national, and international laws regarding cybersecurity and unauthorized computer access.
                            </li>
                            <li>
                                You will not use Radar for malicious targeting, unauthorized intrusion, harassment, or denial of service activities.
                            </li>
                        </ul>
                    </section>

                    {/* Section 3 */}
                    <section className="bg-slate-900/40 border border-slate-800/80 rounded-none p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-mono font-semibold text-slate-100 mb-3 flex items-center gap-2">
                            <span className="text-cyan-400">03.</span> Disclaimer of Warranties
                        </h2>
                        <p>
                            THE SOFTWARE IS PROVIDED <strong>`&quot:`AS IS`&quot:`</strong> AND <strong>`&quot:`AS AVAILABLE`&quot:`</strong>, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR ACCURACY OF SCAN RESULTS. THE DEVELOPERS DO NOT WARRANT THAT THE SCANNING RESULTS WILL BE ERROR-FREE, COMPLETE, OR UNINTERRUPTED.
                        </p>
                    </section>

                    {/* Section 4 */}
                    <section className="bg-slate-900/40 border border-slate-800/80 rounded-none p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-mono font-semibold text-slate-100 mb-3 flex items-center gap-2">
                            <span className="text-cyan-400">04.</span> Limitation of Liability & Risk Assumption
                        </h2>
                        <p className="mb-3">
                            <strong>User Assumes All Risks:</strong> Security scanning tools inherently generate network traffic, packet sequences, and payload probes that may cause unexpected behavior, system strain, false positives, service disruption, or alerts in target intrusion detection systems (IDS/IPS).
                        </p>
                        <p>
                            IN NO EVENT SHALL THE DEVELOPERS, AUTHORS, OR MAINTAINERS BE LIABLE FOR ANY CLAIM, DAMAGES, DIRECT OR INDIRECT LOSSES, DATA LOSS, FINANCIAL LOSS, OR OTHER LIABILITY ARISING FROM, OUT OF, OR IN CONNECTION WITH THE USE OR MISUSE OF THIS SOFTWARE.
                        </p>
                    </section>

                    {/* Section 5 */}
                    <section className="bg-slate-900/40 border border-slate-800/80 rounded-none p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-mono font-semibold text-slate-100 mb-3 flex items-center gap-2">
                            <span className="text-cyan-400">05.</span> Acceptance of Terms
                        </h2>
                        <p>
                            By accessing, logging into, or triggering any scanning workflow within Radar, you confirm that you have read, understood, and agreed to these terms in full. If you do not agree, you must immediately cease using the platform.
                        </p>
                    </section>
                </div>

                {/* Footer Navigation */}
                <div className="mt-12 pt-6 border-t border-slate-800 flex items-center justify-between">
                    <Link
                        href="/dashboard"
                        className="text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
                    >
                        ← Return to Platform
                    </Link>
                    <span className="text-xs font-mono text-slate-500">
                        Radar Security Research &copy; {new Date().getFullYear()}
                    </span>
                </div>
            </main>
        </div>
    );
}