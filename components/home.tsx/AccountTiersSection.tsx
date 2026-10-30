import { Building2, Check, ShieldAlert, UserCheck } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import Link from 'next/link';

export function AccountTiersSection() {
    return (
        <section className="border-b border-zinc-900 bg-black py-20 font-mono">
            <div className="container mx-auto max-w-6xl px-4 space-y-16">
                <div>
                    <div className="mb-8">
                        <p className="text-xs uppercase tracking-widest text-emerald-500">// access_control_matrix</p>
                        <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                            Tailored for Independent Research & Enterprise SecOps.
                        </h2>
                        <p className="mt-2 text-xs text-zinc-400 max-w-2xl">
                            Enforcing strict authorization boundaries based on operational roles and domain ownership verification.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* ROL 1: ANALISTA / AUDITOR */}
                        <div className="border border-zinc-800/80 bg-zinc-950/60 p-6 relative flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold uppercase">
                                        <UserCheck className="size-4" />
                                        <span>[ROLE_01] // RESEARCHER & AUDITOR</span>
                                    </div>
                                    <Badge variant="outline" className="border-zinc-800 text-zinc-400 text-[10px] bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-none">
                                        ANY EMAIL ALLOWED
                                    </Badge>
                                </div>
                                <h3 className="text-lg font-bold text-white">Global OSINT & Multi-Target Recon</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">
                                    Designed for security researchers, bug bounty hunters, and external auditors requiring broad passive exposure visibility across multiple targets.
                                </p>

                                <div className="pt-2 space-y-2 text-xs">
                                    <p className="text-[10px] uppercase tracking-wider text-emerald-500/80 font-semibold">
                                        Capabilities & Scope Limits:
                                    </p>
                                    <ul className="space-y-2 text-zinc-300">
                                        <li className="flex items-start gap-2">
                                            <Check className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                            <span>Multi-tenant subdomain & DNS passive enumeration array.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                            <span>Register with any domain (Personal or Work).</span>
                                        </li>
                                        <li className="flex items-start gap-2 text-amber-400/90">
                                            <ShieldAlert className="size-3.5 text-amber-500 shrink-0 mt-0.5" />
                                            <span>Invasive probing  restricted to explicitly invited scopes.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-zinc-900/80 ">
                                <Button asChild variant="outline" className="w-full  border-zinc-800 hover:border-emerald-500/50  text-zinc-300 hover:text-white text-xs h-9 rounded-none">
                                    <Link href="/signup?type=analyst">&gt; Register as Analyst</Link>
                                </Button>
                            </div>
                        </div>

                        {/* ROL 2: ORGANIZACIÓN / ENTERPRISE */}
                        <div className="border border-emerald-500/30 bg-zinc-950/80 p-6 relative flex flex-col justify-between shadow-[0_0_20px_rgba(16,185,129,0.03)]">
                            <div className="absolute top-0 left-0 right-0 h-[2px] bg-emerald-500" />
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold uppercase">
                                        <Building2 className="size-4" />
                                        <span>[ROLE_02] // ENTERPRISE ORG</span>
                                    </div>
                                    <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] rounded-none">
                                        WORK EMAIL REQUIRED
                                    </Badge>
                                </div>
                                <h3 className="text-lg font-bold text-white">Verified Perimeter & Continuous Defense</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">
                                    Tailored for internal SecOps teams needing continuous perimeter surveillance, asset drift alerts, and authorized active probing on corporate domains.
                                </p>

                                <div className="pt-2 space-y-2 text-xs">
                                    <p className="text-[10px] uppercase tracking-wider text-emerald-500/80 font-semibold">
                                        Capabilities & Scope Limits:
                                    </p>
                                    <ul className="space-y-2 text-zinc-300">
                                        <li className="flex items-start gap-2">
                                            <Check className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                            <span>Automatic domain association via corporate email (`@company.com`).</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                            <span>Unlocks authorized active Nmap probing via <strong>Ownership Challenge</strong>.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                            <span>Continuous background cronjobs & automated drift alerts.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-zinc-900/80">
                                <Button asChild className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs h-9 rounded-none">
                                    <Link href="/signup?type=enterprise">&gt; Claim Corporate Scope</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}