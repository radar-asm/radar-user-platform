import {
  ArchitectureSection,
  HomeHeroSection,
  PipelineSection,
} from "@/components/(marketing)/home.tsx/HomePageSections";
import { Radar } from "lucide-react";
import Link from "next/link";

const REPOSITORIES = [
  { label: "API", href: "https://github.com/radar-asm/radar-api" },
  { label: "Worker", href: "https://github.com/radar-asm/radar-worker" },
  {
    label: "Frontend",
    href: "https://github.com/radar-asm/radar-user-platform",
  },
] as const;

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden bg-[#f5f7fb] text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-50" />
      <HomeHeroSection />
      <main>
        <PipelineSection />
        <ArchitectureSection />
      </main>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-slate-900"
          >
            <Radar className="size-4 text-blue-600" />
            RADAR
          </Link>
        </div>
        <nav
          aria-label="Project repositories"
          className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
        >
          <a
            href="https://github.com/radar-asm"
            target="_blank"
            rel="noreferrer"
            className="hover:text-blue-600"
          >
            GitHub Org
          </a>
          {REPOSITORIES.map((repository) => (
            <a
              key={repository.label}
              href={repository.href}
              target="_blank"
              rel="noreferrer"
              className="hover:text-blue-600"
            >
              {repository.label} Repo
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
