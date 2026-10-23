"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, ChevronDown } from "lucide-react";
import { useOrganization } from "@/context/organizationProvider";
import PrefetchLink from "@/components/link/prefetchLink";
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
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-800 px-3">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-4" />
      <Breadcrumb>
        <BreadcrumbList className='md:text-sm text-[0.7em]'>
          <BreadcrumbItem>
            {breadcrumbSegments.length === 0 ? (
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            ) : (
              <BreadcrumbLink asChild>
                <Link href="/dashboard">Dashboard</Link>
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
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isCurrent ? (
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <PrefetchLink url={href} name={label} className="" />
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
            <Button variant="outline" size="xs" className="gap-2 rounded-none">
              <Building2 aria-hidden="true" />
              <span className="hidden md:inline">My Organizations</span>
              <span className="md:hidden inline">Orgs</span>
              <ChevronDown aria-hidden="true" className="size-3.5 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>My Organizations</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {myOrganizations.length > 0 ? (
              myOrganizations.map((item) => (
                <DropdownMenuItem key={item.title} asChild>
                  <PrefetchLink url={item.url} name={item.title} className="" />
                </DropdownMenuItem>
              ))
            ) : (
              <DropdownMenuItem disabled>No organizations assigned</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}