import { Building2, Check, ShieldAlert, UserCheck } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import Link from 'next/link';

export function AccountTiersSection() {
    return (
        <section className="border-b border-slate-200/80 bg-white/40 backdrop-blur py-20 font-sans">
            <div className="container mx-auto max-w-6xl px-4 space-y-16">
                <div>
                    <div className="mb-12 text-center">
                        <p className="text-xs uppercase tracking-widest text-blue-600 font-semibold">// Deployment Models</p>
                        <h2 className="mt-2 text-2xl font-bold text-[#1a1f26] sm:text-3xl">
                            Tailored for Enterprise SecOps & Independent Auditors
                        </h2>
                        <p className="mt-2 text-sm text-[#475569] max-w-2xl mx-auto">
                            Choose the workspace architecture aligned with your governance model and assessment scope.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* ROL 1: ENTERPRISE ORG */}
                        <div className="border border-blue-500/40 bg-white p-8 relative flex flex-col justify-between rounded-2xl shadow-lg shadow-blue-500/5">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600 rounded-t-2xl" />
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-xs text-blue-600 font-bold uppercase tracking-wider">
                                        <Building2 className="size-4" />
                                        <span>Enterprise Organization</span>
                                    </div>
                                    <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-md font-medium">
                                        Internal Security Teams
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-[#1a1f26]">Proactive Perimeter & Continuous Governance</h3>
                                <p className="text-xs text-[#475569] leading-relaxed">
                                    Built for CISOs, CTOs, and internal SecOps teams managing corporate domain baselines and continuous exposure monitoring.
                                </p>

                                <div className="pt-4 space-y-3 text-xs border-t border-slate-100">
                                    <ul className="space-y-2.5 text-slate-700">
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                            <span>Corporate domain scope derived from verified work email</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                            <span>Continuous baseline tracking & automated drift alerts</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                            <span>Ownership-verified deep infrastructure & port assessment</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-blue-600 shrink-0 mt-0.5" />
                                            <span>Role-based access control (RBAC) for internal & external auditors</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="mt-8 pt-4 border-t border-slate-100">
                                <Button asChild className="w-full bg-[#2563eb] hover:bg-blue-500 text-white font-medium hover:text-blue-600 text-xs h-10 rounded-xl shadow-sm">
                                    <Link href="/signup?type=enterprise">Provision Enterprise Workspace &rarr;</Link>
                                </Button>
                            </div>
                        </div>

                        {/* ROL 2: MSSP & AUDITOR */}
                        <div className="border border-slate-200/80 bg-white p-8 relative flex flex-col justify-between rounded-2xl shadow-sm hover:border-slate-300 transition-all">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-xs text-slate-600 font-bold uppercase tracking-wider">
                                        <UserCheck className="size-4" />
                                        <span>MSSP & Security Auditor</span>
                                    </div>
                                    <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-md font-medium">
                                        Consultants & Advisory
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-[#1a1f26]">Multi-Tenant Reconnaissance & Client Audits</h3>
                                <p className="text-xs text-[#475569] leading-relaxed">
                                    Designed for security consultants, MSSPs, and external auditors conducting authorized passive assessments across multiple client scopes.
                                </p>

                                <div className="pt-4 space-y-3 text-xs border-t border-slate-100">
                                    <ul className="space-y-2.5 text-slate-700">
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Seamless multi-tenant workspace switching across client domains</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Non-intrusive passive OSINT & certificate transparency discovery</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Collaborative invitation workflows with client organizations</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Active probing strictly governed by explicit client authorization</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="mt-8 pt-4 border-t border-slate-100">
                                <Button asChild className="w-full border-slate-300 bg-slate-900 text-white hover:bg-slate-800 hover:text-black font-medium text-xs h-10 rounded-xl shadow-sm">
                                    <Link href="/signup?type=analyst">Register as Security Auditor &rarr;</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}