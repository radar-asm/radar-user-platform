"use client";

import { Badge } from "@/components/ui/badge";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useScanner } from "@/context/ScannerProvider";
import { useOrganization } from "@/context/organizationProvider";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { ChevronDown, Loader2, Play } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

const subscribeToNothing = () => () => undefined;
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

const breadcrumbLabels: Record<string, string> = {
  "delta-log": "Last Scan Details",
  "cve-inventory": "CVE Inventory",
  organization: "Organization",
  accept: "Accept Invitation",
};

function getBreadcrumbLabel(
  segment: string,
  activeOrg: ReturnType<typeof useOrganization>["activeOrg"],
  auditorScans: ReturnType<typeof useOrganization>["auditorOrganizationScans"],
): string {
  const matchedAuditorScan = findAuditorScanForSegment(
    segment,
    activeOrg,
    auditorScans,
  );
  if (activeOrg && String(activeOrg.organization_id) === segment) {
    return activeOrg.root_domain;
  }
  if (matchedAuditorScan) {
    return matchedAuditorScan.organizationName ?? matchedAuditorScan.targetRoot;
  }

  return (
    breadcrumbLabels[segment] ??
    segment
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function findAuditorScanForSegment(
  segment: string,
  activeOrg: ReturnType<typeof useOrganization>["activeOrg"],
  auditorScans: ReturnType<typeof useOrganization>["auditorOrganizationScans"],
) {
  if (activeOrg) return undefined;
  return auditorScans.find((scan) => String(scan.organizationId) === segment);
}

function DashboardBreadcrumbs({
  pathname,
  activeOrg,
  auditorScans,
}: {
  pathname: string;
  activeOrg: ReturnType<typeof useOrganization>["activeOrg"];
  auditorScans: ReturnType<typeof useOrganization>["auditorOrganizationScans"];
}) {
  const segments = pathname.split("/").filter(Boolean).slice(1);
  return (
    <Breadcrumb>
      <BreadcrumbList className="text-xs sm:text-sm text-slate-500 hidden md:flex">
        <BreadcrumbItem>
          {segments.length === 0 || activeOrg?.organization_id ? (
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
        {segments.map((segment, index) => {
          const href = `/dashboard/${segments.slice(0, index + 1).join("/")}`;
          const label = getBreadcrumbLabel(segment, activeOrg, auditorScans);
          const isCurrent = index === segments.length - 1;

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
  );
}

export default function DashboardHeader() {
  const pathname = usePathname();
  const { activeOrg, auditorOrganizationScans } = useOrganization();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm px-4 font-sans text-[#1a1f26]">
      <SidebarTrigger className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" />
      <Separator orientation="vertical" className="h-4 bg-slate-200" />
      <DashboardBreadcrumbs
        pathname={pathname}
        activeOrg={activeOrg}
        auditorScans={auditorOrganizationScans}
      />
      <div className="ml-auto">
        <HeaderScanActions />
      </div>
    </header>
  );
}

type ScanType = "passive" | "deep";

function ScanModeItem({
  scanType,
  title,
  badge,
  badgeClassName,
  description,
  onSelect,
}: {
  scanType: ScanType;
  title: string;
  badge: string;
  badgeClassName: string;
  description: string;
  onSelect: (scanType: ScanType) => void;
}) {
  return (
    <DropdownMenuItem
      onClick={() => {
        onSelect(scanType);
      }}
      className="flex flex-col items-start gap-1.5 rounded-xl p-3 cursor-pointer focus:bg-slate-50"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-900 leading-tight">
          {title}
        </span>
        <Badge
          variant="outline"
          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${badgeClassName}`}
        >
          {badge}
        </Badge>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-500">
        {description}
      </p>
    </DropdownMenuItem>
  );
}

function ScanActionMenuContent({
  onSelect,
}: {
  onSelect: (scanType: ScanType) => void;
}) {
  return (
    <DropdownMenuContent
      align="end"
      className="w-80 rounded-2xl border-slate-200 bg-white p-2 shadow-xl font-sans text-[#1a1f26]"
    >
      <ScanModeItem
        scanType="passive"
        title="Passive OSINT Scan"
        badge="Fast • Non-Intrusive"
        badgeClassName="border-emerald-200 bg-emerald-50 text-emerald-700"
        description="DNS enumeration, certificate transparency &amp; HTTP banners."
        onSelect={onSelect}
      />
      <DropdownMenuSeparator className="my-1.5 bg-slate-100" />
      <ScanModeItem
        scanType="deep"
        title="Deep Infrastructure Scan"
        badge="Full Probe"
        badgeClassName="border-blue-200 bg-blue-50 text-blue-700"
        description="Active port discovery, service fingerprinting &amp; CVE matching."
        onSelect={onSelect}
      />
    </DropdownMenuContent>
  );
}

export function HeaderScanActions() {
  const { activeOrg } = useOrganization();
  const { loading, startScan } = useScanner();
  const { user } = useAuth();
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    getClientMountedSnapshot,
    getServerMountedSnapshot,
  );
  const isDisabled = mounted ? !activeOrg || loading : false;

  const handleTriggerScan = (scanType: ScanType) => {
    if (!activeOrg?.root_domain || loading) return;
    void startScan(activeOrg.root_domain, scanType === "passive").catch(
      (error: unknown) => {
        console.error("Failed to start scan from dashboard header:", error);
        toast.error("Something went wrong while connecting to the server");
      },
    );
  };

  return (
    <div className="flex items-center gap-2.5">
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
          <ScanActionMenuContent onSelect={handleTriggerScan} />
        </DropdownMenu>
      )}
    </div>
  );
}
