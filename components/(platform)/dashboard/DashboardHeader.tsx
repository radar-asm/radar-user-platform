"use client";

import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from '@/context/AuthContext';
import { useScanner } from '@/context/ScannerProvider';
import { useOrganization } from "@/context/organizationProvider";
import { TENANT_TYPES } from '@/helpers/dictionary';
import { ArrowLeft, ChevronDown, Loader2, Play } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

const subscribeToNothing = () => () => { };
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export default function DashboardHeader() {
  const pathname = usePathname();
  const { activeOrg, auditorOrganizationScans } = useOrganization()
  const breadcrumbSegments = pathname.split("/").filter(Boolean).slice(1);
  const breadcrumbLabels: Record<string, string> = {
    "delta-log": "Last Scan Details",
    "cve-inventory": "CVE Inventory",
    organization: "Organization",
    accept: "Accept Invitation",
  };

  console.log({ auditorOrganizationScans })
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm px-4 font-sans text-[#1a1f26]">
      <Link
        href="/"
        aria-label="Back to home"
        title="Back to home"
        className="inline-flex size-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
      </Link>
      <SidebarTrigger className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" />
      <Separator orientation="vertical" className="h-4 bg-slate-200" />
      <Breadcrumb>
        <BreadcrumbList className="text-xs sm:text-sm text-slate-500 hidden md:flex">
          <BreadcrumbItem>
            {breadcrumbSegments.length === 0 || activeOrg?.organization_id ? (
              <BreadcrumbPage className="font-semibold text-[#1a1f26]">
                Dashboard
              </BreadcrumbPage>
            ) : (
              <BreadcrumbLink asChild>
                <Link
                  href="/dashboard"
                  className="text-slate-500 hover:text-blue-600 transition-colors"
                >
                  Dashboard
                </Link>
              </BreadcrumbLink>
            )}
          </BreadcrumbItem>
          {breadcrumbSegments.map((segment, index) => {
            const href = `/dashboard/${breadcrumbSegments.slice(0, index + 1).join("/")}`;

            const matchedAuditorScan =
              !activeOrg
                ? auditorOrganizationScans.find(
                  (scan) => String(scan.organizationId) === segment
                )
                : undefined;

            const isOrgSegment =
              (activeOrg !== null && String(activeOrg.organization_id) === segment) ||
              Boolean(matchedAuditorScan);

            const label = isOrgSegment
              ? activeOrg?.root_domain ??
              matchedAuditorScan?.organizationName ??
              matchedAuditorScan?.targetRoot ??
              segment
              : breadcrumbLabels[segment] ??
              segment
                .replace(/[-_]/g, " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());

            const isCurrent = index === breadcrumbSegments.length - 1;

            return (
              <React.Fragment key={href}>
                <BreadcrumbSeparator className="text-slate-300" />
                <BreadcrumbItem>
                  {isCurrent ? (
                    <BreadcrumbPage className="font-semibold text-[#1a1f26]">
                      {label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <PrefetchLink
                        url={href}
                        name={label}
                        className="text-slate-500 hover:text-blue-600 transition-colors"
                      />
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto">
        <HeaderScanActions />
      </div>
    </header>
  );
}

export function HeaderScanActions() {
  const { activeOrg } = useOrganization();
  const { loading, startScan } = useScanner();
  const { user } = useAuth()
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    getClientMountedSnapshot,
    getServerMountedSnapshot,
  );

  const isDisabled = mounted ? !activeOrg || loading : false;

  const handleTriggerScan = async (scanType: "passive" | "deep") => {
    if (!activeOrg?.root_domain || loading) return;
    // isOsintMode = true para Passive OSINT, false para Deep Infrastructure
    const isOsintMode = scanType === "passive";
    await startScan(activeOrg.root_domain, isOsintMode);
  };
  if (user?.readOnly) {
    // Guest demo session: the API rejects scans, so offer no scan controls.
    return (
      <Badge
        variant="outline"
        className="rounded-lg border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
      >
        Demo · Read-only
      </Badge>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      {/* Botón Scheduled Scans PRO */}
      {/* <Link
        href={
          activeOrg?.organization_id
            ? `/dashboard/${activeOrg.organization_id}/platform-pricing`
            : "/platform-pricing"
        }
        prefetch={true}
      >
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-2 rounded-xl border-amber-200 bg-amber-50/70 px-3 text-xs font-medium text-amber-800 hover:bg-amber-100/80 hover:text-amber-900 shadow-2xs cursor-pointer"
        >
          <Lock className="size-3.5 text-amber-600" />
          <span className="hidden sm:inline">Scheduled Scans</span>
          <Badge className="bg-amber-200/80 text-amber-900 hover:bg-amber-200 border-0 px-1.5 py-0 text-[10px] font-bold uppercase tracking-wide rounded-md">
            PRO
          </Badge>
        </Button>
      </Link> */}

      {user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL && (

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              disabled={isDisabled}
              className="h-9 gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {mounted && loading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Play className="size-3.5 fill-current" />
              )}
              <span>{mounted && loading ? "Scanning..." : "Run New Scan"}</span>
              <ChevronDown className="size-3.5 opacity-80" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-80 rounded-2xl border-slate-200 bg-white p-2 shadow-xl font-sans text-[#1a1f26]"
          >
            {/* Opción 1: Passive OSINT Scan */}
            <DropdownMenuItem
              onClick={() => handleTriggerScan("passive")}
              className="flex flex-col items-start gap-1.5 rounded-xl p-3 cursor-pointer focus:bg-slate-50"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 leading-tight">
                  Passive OSINT Scan
                </span>
                <Badge
                  variant="outline"
                  className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                >
                  Fast • Non-Intrusive
                </Badge>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                DNS enumeration, certificate transparency &amp; HTTP banners.
              </p>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1.5 bg-slate-100" />

            {/* Opción 2: Deep Infrastructure Scan */}
            <DropdownMenuItem
              onClick={() => handleTriggerScan("deep")}
              className="flex flex-col items-start gap-1.5 rounded-xl p-3 cursor-pointer focus:bg-slate-50"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 leading-tight">
                  Deep Infrastructure Scan
                </span>
                <Badge
                  variant="outline"
                  className="shrink-0 rounded-md border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700"
                >
                  Full Probe
                </Badge>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Active port discovery, service fingerprinting &amp; CVE matching.
              </p>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}