"use client";

import Action from '@/components/ui/action/calendly';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ArrowRight, Menu, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";


export default function HomeNav() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            <nav className="sticky top-4 z-50 w-full flex items-center justify-between py-3 px-4 bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-sm">
                {/* Logo & Brand */}
                <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="size-9 rounded-xl bg-[#2563eb] flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
                        <ShieldCheck className="size-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="font-black tracking-wider text-[#1a1f26] text-base">RADAR</span>
                        <span className="text-[10px] font-mono font-semibold bg-blue-50 text-[#2563eb] border border-blue-200/80 px-1.5 py-0.5 rounded">
                            ASM
                        </span>
                    </div>
                </Link>

                {/* Links centrales estáticos (Desktop) */}
                <div className="hidden md:flex items-center gap-1 bg-slate-100/80 border border-slate-200/60 p-1 rounded-xl text-xs font-medium text-slate-600">
                    <Link
                        href="/"
                        className="px-3 py-1.5 rounded-lg hover:text-[#1a1f26] hover:bg-white transition-all"
                    >
                        Platform Overview
                    </Link>
                    <Link
                        href="/about"
                        className="px-3 py-1.5 rounded-lg hover:text-[#1a1f26] hover:bg-white transition-all"
                    >
                        About Us
                    </Link>
                    <Link
                        href="/pricing"
                        className="px-3 py-1.5 rounded-lg hover:text-[#1a1f26] hover:bg-white transition-all"
                    >
                        Pricing
                    </Link>
                    <Link
                        href="/terms"
                        className="px-3 py-1.5 rounded-lg hover:text-[#1a1f26] hover:bg-white transition-all"
                    >
                        Terms &amp; Governance
                    </Link>
                </div>

                {/* Acciones de la derecha (Desktop + Botón Hamburguesa Mobile) */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <Link
                        href="/login"
                        className="hidden sm:inline-block text-xs font-medium text-slate-600 hover:text-[#1a1f26] transition-colors px-2"
                    >
                        Sign In
                    </Link>
                    <Link
                        href="/signup"
                        className="hidden sm:inline-flex items-center justify-center bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-medium px-4 py-2 rounded-xl shadow-sm transition-all gap-1.5"
                    >
                        Start Free Workspace &rarr;
                    </Link>

                    {/* Trigger Mobile */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open navigation menu"
                        className="md:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-slate-50 text-[#1a1f26] hover:bg-slate-100 transition-colors"
                    >
                        <Menu className="size-5" />
                    </button>
                </div>
            </nav>

            <MobileNavBar open={mobileOpen} onOpenChange={setMobileOpen} />
        </>
    );
}

function MobileNavBar({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-sm border-l border-slate-200 bg-[#f2f4f7] p-6 text-[#1a1f26] font-sans flex flex-col justify-between"
            >
                <div className="space-y-6">
                    {/* HEADER DEL SIDEBAR */}
                    <SheetHeader className="text-left p-0 border-b border-slate-200 pb-4">
                        <div className="flex items-center gap-2.5">
                            <div className="size-8 rounded-xl bg-[#2563eb] flex items-center justify-center text-white">
                                <ShieldCheck className="size-4" />
                            </div>
                            <SheetTitle className="text-sm font-black uppercase tracking-wider text-[#1a1f26] flex items-center gap-1.5">
                                RADAR
                                <span className="text-[10px] font-mono font-semibold bg-blue-50 text-[#2563eb] border border-blue-200/80 px-1.5 py-0.5 rounded">
                                    ASM
                                </span>
                            </SheetTitle>
                        </div>
                    </SheetHeader>

                    {/* MENÚ DE LINKS MOBILE */}
                    <div className="flex flex-col space-y-1 text-sm font-medium pt-1">
                        <Link
                            href="/"
                            onClick={() => onOpenChange(false)}
                            className="px-3 py-2.5 rounded-xl text-slate-700 hover:bg-white hover:text-[#1a1f26] transition-all flex items-center justify-between"
                        >
                            <span>Platform Overview</span>
                            <ArrowRight className="size-4 text-slate-400" />
                        </Link>
                        <Link
                            href="/pricing"
                            className="px-3 py-1.5 rounded-lg hover:text-[#1a1f26] hover:bg-white transition-all"
                        >
                            Pricing
                        </Link>
                        <Link
                            href="/about"
                            onClick={() => onOpenChange(false)}
                            className="px-3 py-2.5 rounded-xl text-slate-700 hover:bg-white hover:text-[#1a1f26] transition-all flex items-center justify-between"
                        >
                            <span>About Us</span>
                            <ArrowRight className="size-4 text-slate-400" />
                        </Link>
                        <Link
                            href="/terms"
                            onClick={() => onOpenChange(false)}
                            className="px-3 py-2.5 rounded-xl text-slate-700 hover:bg-white hover:text-[#1a1f26] transition-all flex items-center justify-between"
                        >
                            <span>Terms &amp; Governance</span>
                            <ArrowRight className="size-4 text-slate-400" />
                        </Link>

                        <div className="my-2 border-t border-slate-200" />

                        <Link
                            href="/login"
                            onClick={() => onOpenChange(false)}
                            className="px-3 py-2.5 rounded-xl text-slate-700 hover:bg-white hover:text-[#1a1f26] transition-all flex items-center justify-between"
                        >
                            <span>Sign In</span>
                            <ArrowRight className="size-4 text-slate-400" />
                        </Link>
                        <Link
                            href="/signup"
                            onClick={() => onOpenChange(false)}
                            className="mt-2 px-4 py-3 rounded-xl bg-[#2563eb] text-white font-semibold hover:bg-blue-700 transition-all flex items-center justify-between shadow-sm"
                        >
                            <span>Start Free Workspace</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>

                {/* FOOTER DEL SIDEBAR: BOTÓN DEMO */}
                <div className="space-y-3 pt-6 border-t border-slate-200">
                    <p className="text-xs text-[#73808c]">Need an enterprise walkthrough?</p>
                    <div className="w-full flex justify-center [&>button]:w-full">
                        <Action />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}