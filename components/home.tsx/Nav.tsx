"use client";

import { useState } from "react";
import { Terminal, Menu, ShieldCheck } from "lucide-react";
import { Badge } from "../ui/badge";
import Link from "next/link";
import Action from "@/app/pricing/calendly";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "../ui/sheet";
import { Button } from "../ui/button";

export default function HomeNav() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="container md:max-w-6xl mx-auto px-4 mb-16 flex items-center justify-between border border-zinc-800/80 bg-black/80 backdrop-blur px-4 py-3 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)]">
            {/* LADO IZQUIERDO: LOGO Y BADGES */}
            <div className="flex items-center gap-3">
                <div className="flex gap-1.5 items-center hidden md:flex">
                    <div className="w-2.5 h-2.5 rounded-none bg-red-500/80" />
                    <div className="w-2.5 h-2.5 rounded-none bg-yellow-500/80" />
                    <div className="w-2.5 h-2.5 rounded-none bg-emerald-500/80" />
                </div>
                <div className="h-4 w-[1px] bg-zinc-800 mx-1 hidden md:flex" />
                <div className="flex items-center gap-2 font-mono">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-zinc-200 tracking-wider text-[0.8em] uppercase">
                        RADAR // EASM_CORE
                    </span>
                </div>
                <Badge
                    variant="outline"
                    className="border-emerald-500/30 text-emerald-400 bg-emerald-500/5 text-[0.8em] ml-2 font-mono rounded-none hidden md:flex"
                >
                    v2.4_STABLE
                </Badge>
            </div>

            {/* LADO DERECHO: DESKTOP NAV LINKS */}
            <div className="flex items-center gap-5 font-mono hidden md:flex">
                <a
                    href="https://github.com/Chmod351/radar-service"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[0.8em] text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                    <span className="text-emerald-500">$</span>
                    <span className="hidden sm:inline">git clone repository</span>
                </a>
                <Link
                    href="/login"
                    className="text-[0.8em] text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                    Sign in
                </Link>
                <div>
                    <Action />
                </div>
            </div>

            {/* BOTÓN HAMBURGUESA MOBILE */}
            <div className="md:hidden flex items-center">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileOpen(true)}
                    className="text-zinc-300 hover:text-emerald-400 hover:bg-zinc-900/50 rounded-none h-8 w-8"
                >
                    <Menu className="w-5 h-5" />
                    <span className="sr-only">Toggle menu</span>
                </Button>

                {/* SIDEBAR MOBILE */}
                <MobileNavBar open={mobileOpen} onOpenChange={setMobileOpen} />
            </div>
        </nav>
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
                className="w-full  border-l border-zinc-800 bg-black p-6 text-zinc-100 font-mono flex flex-col justify-between rounded-none selection:bg-emerald-500 selection:text-black"
            >
                <div className="space-y-6">
                    {/* HEADER DEL SIDEBAR */}
                    <SheetHeader className="text-left p-0 space-y-2 border-b border-zinc-900 pb-4">
                        <div className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-emerald-400" />
                            <SheetTitle className="text-xs font-bold text-white uppercase tracking-wider">
                                RADAR
                            </SheetTitle>
                        </div>

                    </SheetHeader>

                    {/* MENÚ DE LINKS MOBILE */}
                    <div className="flex flex-col space-y-4 text-xs pt-2">
                        <Link
                            href="/login"
                            onClick={() => onOpenChange(false)}
                            className="text-emerald-300 hover:text-emerald-400 transition-colors py-2 border-b border-zinc-900/60 flex items-center justify-between"
                        >
                            <span>// Sign In</span>
                            <span className="text-zinc-600">&gt;</span>
                        </Link>
                        <Link
                            href="/signup"
                            onClick={() => onOpenChange(false)}
                            className="text-zinc-300 hover:text-emerald-400 transition-colors py-2 border-b border-zinc-900/60 flex items-center justify-between"
                        >
                            <span>// Sign Up</span>
                            <span className="text-zinc-600">&gt;</span>
                        </Link>

                        <a
                            href="https://github.com/Chmod351/radar-service"
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => onOpenChange(false)}
                            className="text-zinc-300 hover:text-emerald-400 transition-colors py-2 border-b border-zinc-900/60 flex items-center justify-between"
                        >
                            <span>$ git clone repo</span>
                            <span className="text-emerald-500/80 text-[10px]">[GH]</span>
                        </a>
                    </div>
                </div>

                {/* FOOTER DEL SIDEBAR: BOTÓN DEMO */}
                <div className="space-y-4 pt-6 border-t border-zinc-900">
                    <div className="w-full flex justify-center [&>button]:w-full">
                        <Action />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}