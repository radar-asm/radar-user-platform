"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { logoutAction } from "../actions";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import OrgValidationModal from "@/components/dashboard/OrgValidationModal";
import { useOrganization } from "@/context/organizationProvider";
import { Building2, ChartAreaIcon, ChevronDown, LogOut, MonitorCloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-lg font-semibold text-gray-500 font-mono">
          Loading...
        </div>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </React.Suspense>
  );
}

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading] = React.useState(false);
  const { user, logout } = useAuth();
  const { activeOrg, validationRequest, requestValidation, closeValidation, organizations } =
    useOrganization();
  const [val, setValue] = React.useState("")

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter(); // Hook de navegación para prefetch explícito
  const breadcrumbSegments = pathname
    .split("/")
    .filter(Boolean)
    .slice(1);
  const breadcrumbLabels: Record<string, string> = {
    "delta-log": "Last Scan Details",
    organization: "Organization",
    accept: "Accept Invitation",
  };

  // Función helper para forzar el prefetch de la ruta al pasar el cursor
  const handlePrefetch = React.useCallback(
    (url: string) => {
      if (url && router) {
        router.prefetch(url);
      }
    },
    [router]
  );

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setValue(value)
  }

  console.log({ activeOrg })

  const checkIsActive = (itemUrl: string) => {
    const [itemPath, itemQuery] = itemUrl.split("?");
    if (pathname !== itemPath) return false;
    if (itemQuery) {
      const itemParams = new URLSearchParams(itemQuery);
      const targetId = itemParams.get("targetId");
      return searchParams.get("targetId") === targetId;
    }
    return !searchParams.has("targetId");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg font-semibold text-gray-500 font-mono">Loading...</p>
      </div>
    );
  }
  const NAV_ITEMS = {
    main: [
      { title: "Dashboard", url: "/dashboard", icon: <MonitorCloud /> },
      { title: "Last Scan Details", url: "/dashboard/delta-log", icon: <ChartAreaIcon /> },
    ],
    config: [
      ...organizations.map((org) => ({
        title: org.organization_name,
        url: `/dashboard/organization?orgId=${org.organization_id}`,
      })),
    ],
    Domains: [
      ...organizations.map((org) => ({
        title: org.organization_name,
        url: `/dashboard/delta-log?targetId=${org.last_scan_id || org.organization_id}`,
      })),
    ],
    footer: [{ title: "About this Project", url: "/about" }],
  };

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    logout();
    await logoutAction();
  };

  if (!user) {
    return (
      <SidebarProvider defaultOpen={true}>
        <Sidebar variant="sidebar" collapsible="icon" side="left">
          <SidebarHeader className="h-14 flex items-center px-4 border-b border-sidebar-border">
            <div className="flex items-center gap-2 font-semibold">
              <div className="size-4 rounded-full border-2 border-amber-500 animate-pulse tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden" />
              <span className="tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden">
                RADAR
              </span>
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Control Panel</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.main.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                        <Link
                          href={item.url}
                          className="font-medium"
                          prefetch={true}
                          onMouseEnter={() => handlePrefetch(item.url)}
                          onFocus={() => handlePrefetch(item.url)}
                        >
                          {item.icon}  {item.title}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    );
  }
  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon" side="left">
        <SidebarHeader className="h-14 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2 font-semibold">
            <div className="size-4 rounded-full border-2 border-amber-500 animate-pulse tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden" />
            <span className="tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden">
              RADAR
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Control Panel</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.main.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                      <Link
                        href={item.url}
                        className="font-medium"
                        prefetch={true}
                        onMouseEnter={() => handlePrefetch(item.url)}
                        onFocus={() => handlePrefetch(item.url)}
                      >
                        {item.icon}     {item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />

          {user?.tenant_type === "company_internal" && activeOrg?.verified === 0 && activeOrg.granted_role !== "internal_owner" && (
            <SidebarGroup className="max-h-60 overflow-y-auto">
              <Card className="border-amber-500/20 bg-amber-500/5 text-amber-200">
                <CardHeader className="flex flex-row items-center justify-center space-y-0 pb-2 text-center">
                  <CardTitle className="text-xs font-semibold tracking-wider uppercase text-amber-400 text-center w-full">
                    Ownership Challenge
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-1">
                  <p className="text-xs leading-relaxed text-zinc-300">
                    To unlock member management, external audits, and deep passive surface scanning,
                    you must verify technical ownership of this domain.
                  </p>

                  <Button
                    size="sm"
                    className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 font-semibold text-xs h-8 shadow-sm transition-colors font-mono"
                    onClick={() => {
                      if (activeOrg) {
                        requestValidation(
                          activeOrg.root_domain,
                          "Verify this organization's technical ownership to unlock its features."
                        );
                      }
                    }}
                  >
                    Reclaim Ownership
                  </Button>
                </CardContent>
              </Card>
            </SidebarGroup>
          )}

          {user?.tenant_type === "company_internal" && activeOrg?.granted_role === "internal_owner" && (
            <>
              {NAV_ITEMS.Domains.length > 1 ? <SidebarSeparator /> : null}
              <SidebarGroup>
                <SidebarGroupLabel>My Organization Panel</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="max-h-40 overflow-y-auto">
                    {NAV_ITEMS.config.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                          <Link
                            href={item.url}
                            className="font-medium"
                            prefetch={true}
                            onMouseEnter={() => handlePrefetch(item.url)}
                            onFocus={() => handlePrefetch(item.url)}
                          >
                            {item.title}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </>
          )}
          {user?.tenant_type === "company_internal" &&
            <SidebarGroup>
              <Card className="border-amber-500/20 bg-zinc-200/5 text-amber-200 justify-center">
                {/* <CardHeader className="flex flex-row items-center justify-center space-y-0  text-center">
                  <CardTitle className="text-xs font-semibold tracking-wider uppercase text-amber-400 text-center w-full">
                    Add More Organizations
                  </CardTitle>
                </CardHeader> */}
                <CardContent className="space-y-3">
                  <Input placeholder='new organization url here' onChange={(e) => handleOnChange(e)} />
                  <Button
                    disabled={!val}
                    size="sm"
                    className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 font-semibold text-xs h-8 shadow-sm transition-colors font-mono"
                    onClick={() => {
                      if (val) {
                        requestValidation(
                          val,
                          "Verify this organization's technical ownership to unlock its features."
                        );
                      }
                    }}
                  >
                    + New Organization
                  </Button>
                </CardContent>
              </Card>
            </SidebarGroup>
          }
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarGroupLabel>About</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.footer.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                    <Link
                      href={item.url}
                      className="font-medium group-data-[collapsible=icon]:hidden"
                      prefetch={true}
                      onMouseEnter={() => handlePrefetch(item.url)}
                      onFocus={() => handlePrefetch(item.url)}
                    >
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator />
          <SidebarMenuButton onClick={(e) => onSubmit(e)}>
            <LogOut className="size-3.5 shrink-0 ml-2 group-data-[collapsible=icon]:hidden" />
            <span className="truncate group-data-[collapsible=icon]:hidden">{user?.email}</span>
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col min-h-svh bg-black">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-800 px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <Breadcrumb>
            <BreadcrumbList>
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
                const label = breadcrumbLabels[segment]
                  ?? segment.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
                const isCurrent = index === breadcrumbSegments.length - 1;

                return (
                  <React.Fragment key={href}>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      {isCurrent ? (
                        <BreadcrumbPage>{label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild>
                          <Link href={href}>{label}</Link>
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
                <Button variant="outline" size="sm" className="gap-2">
                  <Building2 aria-hidden="true" />
                  <span>My Organizations</span>
                  <ChevronDown aria-hidden="true" className="size-3.5 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>My Organizations</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {NAV_ITEMS.Domains.length > 0 ? (
                  NAV_ITEMS.Domains.map((item) => (
                    <DropdownMenuItem key={item.title} asChild>
                      <Link
                        href={item.url}
                        prefetch={true}
                        onMouseEnter={() => handlePrefetch(item.url)}
                        onFocus={() => handlePrefetch(item.url)}
                      >
                        {item.title}
                      </Link>
                    </DropdownMenuItem>
                  ))
                ) : (
                  <DropdownMenuItem disabled>No organizations assigned</DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex-1 p-6 overflow-y-auto">{children}</div>
      </SidebarInset>

      {user?.tenant_type !== "mssp_auditor" && (
        <OrgValidationModal
          open={Boolean(validationRequest)}
          onOpenChange={(open) => {
            if (!open) closeValidation();
          }}
          domain={validationRequest?.domain ?? ""}
          message={validationRequest?.message ?? ""}
          onValidated={closeValidation}
        />
      )}
    </SidebarProvider>
  );
}
