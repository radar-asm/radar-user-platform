"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ArrowUpRight, Menu, Radar } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const SOURCE_URL = "https://github.com/radar-asm/radar-worker";

function MobileNavigationLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="flex flex-col gap-1 text-sm font-medium">
      <Link
        href="/#pipeline"
        onClick={onNavigate}
        className="rounded-xl px-3 py-3 text-slate-700 hover:bg-white"
      >
        How It Works
      </Link>
      <Link
        href="/#architecture"
        onClick={onNavigate}
        className="rounded-xl px-3 py-3 text-slate-700 hover:bg-white"
      >
        Architecture
      </Link>
      <Link
        href="/login"
        onClick={onNavigate}
        className="rounded-xl px-3 py-3 text-slate-700 hover:bg-white"
      >
        Sign In
      </Link>
    </div>
  );
}

function MobileNavigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMobileOpen(true);
        }}
        aria-label="Open navigation menu"
        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-900 transition-colors hover:bg-slate-100 md:hidden"
      >
        <Menu className="size-5" />
      </button>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col justify-between border-l border-slate-200 bg-[#f5f7fb] p-6 text-slate-900 sm:max-w-sm"
        >
          <div className="space-y-6">
            <SheetHeader className="border-b border-slate-200 pb-4 text-left">
              <SheetTitle className="flex items-center gap-2 text-sm font-black tracking-wider text-slate-900">
                <Radar className="size-5 text-blue-600" /> RADAR ASM
              </SheetTitle>
            </SheetHeader>
            <MobileNavigationLinks onNavigate={closeMenu} />
          </div>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            View Source on GitHub <ArrowUpRight className="size-4" />
          </a>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default function HomeNav() {
  return (
    <>
      <nav className="sticky top-4 z-50 flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Radar className="size-5" />
          </span>
          <span className="text-base font-black tracking-wider text-slate-900">
            RADAR
          </span>
          <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
            ASM
          </span>
        </Link>

        <div className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex">
          <Link
            href="/#pipeline"
            className="transition-colors hover:text-blue-600"
          >
            How It Works
          </Link>
          <Link
            href="/#architecture"
            className="transition-colors hover:text-blue-600"
          >
            Architecture
          </Link>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-600"
          >
            Source Code <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 sm:inline-block"
          >
            Sign In
          </Link>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:inline-flex"
          >
            View on GitHub
          </a>
          <MobileNavigation />
        </div>
      </nav>
    </>
  );
}
