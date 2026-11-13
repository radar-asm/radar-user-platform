import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

export const metadata = {
    title: 'About RADAR | Continuous Attack Surface Management',
    description: 'Learn how RADAR helps security teams monitor external exposure and infrastructure change.',
};

const steps = [
    {
        number: "01",
        title: "Choose an authorized target",
        description:
            "Select a domain that you own or have permission to assess, then choose an available scan mode.",
    },
    {
        number: "02",
        title: "Build an infrastructure snapshot",
        description:
            "RADAR gathers observations about the target, such as discovered subdomains, services, and security-relevant settings.",
    },
    {
        number: "03",
        title: "Review what changed",
        description:
            "Compare the latest results with earlier scans to spot new, changed, or no-longer-visible parts of the environment.",
    },
];

export default function AboutPage() {
    return (
        <div className="min-h-screen w-full bg-[#f2f4f7] text-[#1a1f26] font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">
            {/* Fondo sutil de puntos (Dot Grid) */}
            <div className="fixed inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

            <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
                {/* Header */}
                <div className="pb-8 mb-8">
                    <div className="text-xs font-bold text-[#2563eb] mb-2 uppercase tracking-wider">
                        About RADAR
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1f26] tracking-tight">
                        A clearer view of infrastructure change.
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
                        RADAR helps security teams understand what is exposed and what has changed, without having to compare long scan reports by hand.
                    </p>
                </div>

                {/* Contenido Principal en Tarjetas */}
                <div className="space-y-5 text-sm leading-relaxed text-[#475569]">
                    {/* Section 1: What RADAR does */}
                    <section
                        aria-labelledby="what-radar-does"
                        className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm"
                    >
                        <h2
                            id="what-radar-does"
                            className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3"
                        >
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                01
                            </span>
                            What RADAR does
                        </h2>
                        <p>
                            RADAR brings infrastructure observations and scan history into one place. It highlights changes such as newly discovered subdomains, services that appear or disappear, and security settings that have shifted, so teams can see where attention may be needed.
                        </p>
                    </section>

                    {/* Section 2: The problem it solves */}
                    <section
                        aria-labelledby="problem-solved"
                        className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm"
                    >
                        <h2
                            id="problem-solved"
                            className="text-base sm:text-lg font-bold text-[#1a1f26] mb-3 flex items-center gap-3"
                        >
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                02
                            </span>
                            The problem it solves
                        </h2>
                        <p>
                            Infrastructure is never completely static. A new service, forgotten subdomain, or changed configuration can alter an organization’s exposure between reviews. One scan gives a snapshot; repeated reports make it difficult to notice what is genuinely new. RADAR puts those differences up front, helping teams investigate changes sooner and prioritize their work.
                        </p>
                    </section>

                    {/* Section 3: How it works */}
                    <section
                        aria-labelledby="how-it-works"
                        className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm"
                    >
                        <h2
                            id="how-it-works"
                            className="text-base sm:text-lg font-bold text-[#1a1f26] mb-2 flex items-center gap-3"
                        >
                            <span className="inline-flex items-center justify-center bg-blue-50 text-[#2563eb] border border-blue-200/80 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg">
                                03
                            </span>
                            How it works
                        </h2>
                        <p className="mb-6">
                            Each scan adds another snapshot. RADAR keeps the process and the changes easy to follow:
                        </p>

                        <ol className="space-y-4">
                            {steps.map((step) => (
                                <li
                                    key={step.number}
                                    className="flex items-start gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-100"
                                >
                                    <span className="inline-flex items-center justify-center bg-white text-[#2563eb] border border-slate-200/80 text-xs font-mono font-bold px-2.5 py-1 rounded-lg shrink-0 mt-0.5 shadow-2xs">
                                        {step.number}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-bold text-[#1a1f26]">{step.title}</h3>
                                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#475569]">
                                            {step.description}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>

                    {/* Callout: Governance & Authorization */}
                    <aside className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-6 flex items-start gap-3.5">
                        <div className="p-2 rounded-xl bg-amber-100/80 text-amber-700 shrink-0 mt-0.5">
                            <ShieldAlert className="size-4" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-amber-950">
                                Use within your authorization
                            </h2>
                            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-amber-900/80">
                                Only assess infrastructure you own or have explicit permission to test. OSINT mode does not grant permission to scan someone else’s systems; Deep Scan is limited to verified organizations.
                            </p>
                        </div>
                    </aside>
                </div>

                {/* Footer Navigation */}
                <div className="mt-12 pt-6 border-t border-slate-200 flex items-center justify-between">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#2563eb] hover:text-blue-700 transition-colors"
                    >
                        Explore the dashboard
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <Link
                        href="/terms"
                        className="text-xs text-[#73808c] hover:text-[#1a1f26] transition-colors"
                    >
                        Read Terms &amp; Governance &rarr;
                    </Link>
                </div>
            </main>
        </div>
    );
}