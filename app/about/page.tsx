import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
        <main className="w-full px-4 py-10 sm:px-8 sm:py-14 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] font-mono selection:bg-emerald-500 selection:text-black">
            <div className="mx-auto w-full max-w-4xl space-y-12 text-zinc-300">
                <header className="max-w-3xl border-b border-zinc-800 pb-8">
                    <p className="font-mono text-xs uppercase tracking-widest text-amber-500">
                        About RADAR
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                        A clearer view of infrastructure change.
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                        RADAR helps security teams understand what is exposed and what has changed, without having to compare long scan reports by hand.
                    </p>
                </header>

                <section aria-labelledby="what-radar-does">
                    <h2 id="what-radar-does" className="text-xl font-semibold text-zinc-100">
                        What RADAR does
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                        RADAR brings infrastructure observations and scan history into one place. It highlights changes such as newly discovered subdomains, services that appear or disappear, and security settings that have shifted, so teams can see where attention may be needed.
                    </p>
                </section>

                <section aria-labelledby="problem-solved" className="border-y border-zinc-800 py-8">
                    <h2 id="problem-solved" className="text-xl font-semibold text-zinc-100">
                        The problem it solves
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                        Infrastructure is never completely static. A new service, forgotten subdomain, or changed configuration can alter an organization’s exposure between reviews. One scan gives a snapshot; repeated reports make it difficult to notice what is genuinely new. RADAR puts those differences up front, helping teams investigate changes sooner and prioritize their work.
                    </p>
                </section>

                <section aria-labelledby="how-it-works">
                    <div className="max-w-2xl">
                        <h2 id="how-it-works" className="text-xl font-semibold text-zinc-100">
                            How it works
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                            Each scan adds another snapshot. RADAR keeps the process and the changes easy to follow:
                        </p>
                    </div>
                    <ol className="mt-6 divide-y divide-zinc-800 border-y border-zinc-800">
                        {steps.map((step) => (
                            <li key={step.number} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr] sm:gap-4">
                                <span className="font-mono text-xs text-emerald-400">{step.number}</span>
                                <div>
                                    <h3 className="text-sm font-medium text-zinc-100">{step.title}</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">{step.description}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                <aside className="border-l-2 border-amber-500/60 pl-4">
                    <h2 className="text-sm font-semibold text-zinc-200">Use within your authorization</h2>
                    <p className="mt-1 max-w-3xl text-sm leading-relaxed text-zinc-400">
                        Only assess infrastructure you own or have explicit permission to test. OSINT mode does not grant permission to scan someone else’s systems; Deep Scan is limited to verified organizations.
                    </p>
                </aside>

                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                >
                    Explore the dashboard
                    <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </main>
    );
}