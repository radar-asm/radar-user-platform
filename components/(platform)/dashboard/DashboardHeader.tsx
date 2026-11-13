"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, ChevronDown } from "lucide-react";
import { useOrganization } from "@/context/organizationProvider";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DashboardHeader() {
  const pathname = usePathname();
  const { organizations } = useOrganization();
  const breadcrumbSegments = pathname.split("/").filter(Boolean).slice(1);
  const breadcrumbLabels: Record<string, string> = {
    "delta-log": "Last Scan Details",
    organization: "Organization",
    accept: "Accept Invitation",
  };
  const myOrganizations = organizations.map((org) => ({
    title: org.organization_name,
    url: `/dashboard/delta-log?targetId=${org.last_scan_id || org.organization_id}`,
  }));

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm px-4 font-sans text-[#1a1f26]">
      <SidebarTrigger className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" />
      <Separator orientation="vertical" className="h-4 bg-slate-200" />
      <Breadcrumb>
        <BreadcrumbList className="text-xs sm:text-sm text-slate-500">
          <BreadcrumbItem>
            {breadcrumbSegments.length === 0 ? (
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
            const label =
              breadcrumbLabels[segment] ??
              segment.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#1a1f26] font-sans text-xs font-medium shadow-xs h-9 px-3"
            >
              <Building2 aria-hidden="true" className="size-3.5 text-blue-600" />
              <span className="hidden md:inline">My Organizations</span>
              <span className="md:hidden inline">Orgs</span>
              <ChevronDown aria-hidden="true" className="size-3.5 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 rounded-2xl border-slate-200 bg-white p-1.5 shadow-xl font-sans text-[#1a1f26]"
          >
            <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2.5 py-1.5">
              My Organizations
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100" />
            {myOrganizations.length > 0 ? (
              myOrganizations.map((item) => (
                <DropdownMenuItem
                  key={item.title}
                  asChild
                  className="rounded-xl text-xs text-slate-700 focus:bg-blue-50 focus:text-blue-700 cursor-pointer px-2.5 py-2"
                >
                  <PrefetchLink url={item.url} name={item.title} className="w-full font-medium" />
                </DropdownMenuItem>
              ))
            ) : (
              <DropdownMenuItem disabled className="text-xs text-slate-400 px-2.5 py-2">
                No organizations assigned
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}