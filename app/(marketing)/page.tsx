import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Code2,
  Fingerprint,
  GitBranch,
  Radar,
  ScanSearch,
  ShieldCheck,
  ShieldHalf,
  Workflow,
} from "lucide-react";
import Link from "next/link";

const PIPELINE_STEPS = [
  {
    number: "01",
    title: "Asset Discovery (OSINT)",
    description:
      "Passive enumeration of subdomains and DNS records builds an initial external asset inventory before active probing.",
    detail: "DISCOVERY",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "Active Fingerprinting",
    description:
      "Isolated containerized workers use Nmap and HTTP/TLS probes to identify exposed ports, services, banners, and web technologies.",
    detail: "FINGERPRINTING",
    icon: Fingerprint,
  },
  {
    number: "03",
    title: "Deterministic Delta Engine",
    description:
      "Consecutive scans are compared to identify meaningful infrastructure changes: ADDED, REMOVED, and MUTATION.",
    detail: "CHANGE ANALYSIS",
    icon: GitBranch,
  },
  {
    number: "04",
    title: "CVE & Header Correlation",
    description:
      "Detected technologies and versions are correlated with known CVEs; HTTP response headers are inspected for security gaps.",
    detail: "CORRELATION",
    icon: ShieldHalf,
  },
  {
    number: "05",
    title: "Contextual Risk Scoring",
    description:
      "A deterministic 0–100 model evaluates network exposure and TLS/HTTP posture, keeping confirmed exposure distinct from potential CVEs.",
    detail: "RISK CONTEXT",
    icon: Radar,
  },
  {
    number: "06",
    title: "Multi-Tenant Audit Views",
    description:
      "Organization-scoped dashboards expose scan history and findings through role-based access: Tenant → Organization → Role.",
    detail: "ACCESS CONTROL",
    icon: Boxes,
  },
] as const;

const ENGINEERING_DECISIONS = [
  {
    number: "01",
    title: "Decoupled Worker Architecture",
    description:
      "A Bun/TypeScript API coordinates isolated reconnaissance workers. Asynchronous webhooks handle dispatch and completion; SSE streams scan progress to the dashboard.",
    tags: ["Bun", "TypeScript", "SSE", "Containers"],
    icon: Workflow,
  },
  {
    number: "02",
    title: "Authenticated Worker Dispatch",
    description:
      "Worker requests are authenticated with HMAC-SHA256 signatures and timestamp windows to reject tampered requests and reduce replay risk.",
    tags: ["HMAC-SHA256", "Signed requests"],
    icon: Fingerprint,
  },
  {
    number: "03",
    title: "Domain Contracts & Separation",
    description:
      "The scanner collects technical observations; the API interprets and persists them; the Next.js frontend validates and presents typed contracts at its boundaries.",
    tags: ["Next.js", "Zod", "PostgreSQL"],
    icon: Code2,
  },
  {
    number: "04",
    title: "Read-Only Demonstration",
    description:
      "The public demo is designed around seeded historical data and server-enforced read-only permissions, so visitors can inspect scan history without triggering scans or changing records.",
    tags: ["Demo environment", "Read-only access"],
    icon: ShieldCheck,
  },
] as const;

const REPOSITORIES = [
  { label: "API", href: "https://github.com/radar-asm/radar-api" },
  { label: "Worker", href: "https://github.com/radar-asm/radar-worker" },
  {
    label: "Frontend",
    href: "https://github.com/radar-asm/radar-user-platform",
  },
] as const;

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden bg-[#f5f7fb] text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-50" />

      <header className="border-b border-slate-200/80 pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-2 text-[10px] font-semibold tracking-[0.14em] text-blue-700 sm:text-xs">
              <span className="size-1.5 rounded-full bg-blue-600" />
              OPEN-SOURCE ASM &amp; RECONNAISSANCE PLATFORM
            </div>

            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">
              External Attack Surface Monitoring{" "}
              <span className="text-blue-600">&amp; Drift Detection</span>
            </h1>

            <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              A full-stack security engineering project that maps exposed
              infrastructure, tracks historical configuration changes across
              scans, and correlates assets with known CVEs—built with
              TypeScript, Bun, Next.js, and containerized workers.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login?demo=true"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
              >
                Continue as Guest
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="https://github.com/radar-asm"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
              >
                View Source on GitHub
                <ArrowUpRight className="size-4" />
              </a>
            </div>

            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-300/40 sm:p-3">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <span className="size-2.5 rounded-full bg-slate-300" />
                      <span className="size-2.5 rounded-full bg-slate-300" />
                      <span className="size-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="ml-2 text-[11px] font-medium text-slate-500">
                      RADAR / ORGANIZATION OVERVIEW
                    </span>
                  </div>
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                    HISTORICAL SCAN DATA
                  </span>
                </div>

                <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
                  {[
                    { label: "DISCOVERED ASSETS", value: "345", note: "Across scan history" },
                    { label: "DETECTED VULNERABILITIES", value: "97", note: "Correlated findings" },
                    { label: "CONFIGURATION CHANGES", value: "12", note: "Historical deltas" },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <p className="text-[9px] font-semibold tracking-wider text-slate-400">
                        {metric.label}
                      </p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">{metric.note}</p>
                    </div>
                  ))}
                </div>

                <div className="mx-3 mb-3 rounded-xl border border-slate-200 bg-white p-4 sm:mx-4 sm:mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        Infrastructure drift
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Example of changes detected between consecutive scans
                      </p>
                    </div>
                    <span className="text-[10px] font-medium text-slate-400">
                      SCAN #046 → #047
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {[
                      { type: "ADDED", asset: "staging.example.org", detail: "Newly discovered hostname", badge: "bg-emerald-50 text-emerald-700" },
                      { type: "MUTATION", asset: "api.example.org", detail: "TLS configuration changed", badge: "bg-amber-50 text-amber-700" },
                      { type: "REMOVED", asset: "legacy.example.org", detail: "No longer present in latest scan", badge: "bg-slate-100 text-slate-600" },
                    ].map((change) => (
                      <div
                        key={change.type}
                        className="flex flex-wrap items-center gap-2 border-t border-slate-100 py-2.5 first:border-0"
                      >
                        <span className={`min-w-20 rounded-md px-2 py-1 text-center text-[9px] font-bold tracking-wide ${change.badge}`}>
                          {change.type}
                        </span>
                        <span className="font-mono text-[10px] text-slate-700">
                          {change.asset}
                        </span>
                        <span className="ml-auto text-[10px] text-slate-400">
                          {change.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="px-4 pb-3 text-[9px] text-slate-400">
                  Illustrative interface preview. Values shown are sample data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section id="pipeline" className="scroll-mt-28 border-b border-slate-200 bg-white/80 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading
              eyebrow="How it works"
              title="A six-stage reconnaissance and analysis pipeline"
              description="From passive discovery to organization-scoped audit views, each stage produces structured observations consumed by the next part of the system."
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {PIPELINE_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.number}
                    className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-blue-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-blue-600">
                        STEP_{step.number}
                      </span>
                      <Icon className="size-5 text-slate-400" />
                    </div>
                    <p className="mt-5 text-[10px] font-semibold tracking-[0.14em] text-slate-400">
                      {step.detail}
                    </p>
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {step.description}
                    </p>
                    {index < PIPELINE_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-4 left-1/2 z-10 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-600 md:hidden lg:flex"
                      >
                        <ArrowDown className="size-4 motion-safe:animate-pulse" />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            <div className="mt-7 hidden items-center justify-center gap-3 text-[10px] font-semibold tracking-[0.16em] text-slate-400 lg:flex">
              <span>DISCOVERY</span>
              <ArrowRight className="size-3 text-blue-500 motion-safe:animate-pulse" />
              <span>FINGERPRINTING</span>
              <ArrowRight className="size-3 text-blue-500 motion-safe:animate-pulse" />
              <span>DELTA &amp; CORRELATION</span>
              <ArrowRight className="size-3 text-blue-500 motion-safe:animate-pulse" />
              <span>AUDIT VIEWS</span>
            </div>
          </div>
        </section>

        <section id="architecture" className="scroll-mt-28 border-b border-slate-200 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading
              eyebrow="Architecture & engineering decisions"
              title="Built around separation of responsibilities"
              description="The project focuses on explicit boundaries between reconnaissance, orchestration, data interpretation, and presentation."
            />
            <div className="grid gap-4 md:grid-cols-2">
              {ENGINEERING_DECISIONS.map((decision) => {
                const Icon = decision.icon;
                return (
                  <article
                    key={decision.number}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-blue-600">
                        ENGINEERING_{decision.number}
                      </span>
                      <Icon className="size-5 text-slate-400" />
                    </div>
                    <h3 className="mt-5 text-base font-bold text-slate-900">
                      {decision.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {decision.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {decision.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-slate-900">
            <Radar className="size-4 text-blue-600" />
            RADAR
          </Link>
          <p className="mt-2 text-xs text-slate-500">
            Built by Leo · Full-Stack &amp; Security Engineering Portfolio
          </p>
        </div>
        <nav aria-label="Project repositories" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
          <a href="https://github.com/radar-asm" target="_blank" rel="noreferrer" className="hover:text-blue-600">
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
