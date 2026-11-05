"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { logoutAction } from "../../app/actions";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useOrganization } from "@/context/organizationProvider";
import { ChartAreaIcon, LogOut, MonitorCloud, Terminal } from "lucide-react";
import { Input } from "@/components/ui/input";
import SidebarWithNoUser from "./SidebarWithoutUser";
import PrefetchLink from "@/components/link/prefetchLink";
import dynamic from "next/dynamic";
import { NavLinksItems, OwnerShipWarn } from "./SidebarClientComponents";
import { TENANT_TYPES, USER_ROLES } from '@/helpers/dictionary';
import type { MyOrganizationScan } from '@/app/types';

const OrgValidationModal = dynamic(
  () => import("@/components/dashboard/OrgValidationModal"),
  {
    ssr: false,
    loading: () => <span className="font-mono text-xs text-emerald-400">&gt; LOADING_MODAL...</span>,
  },
);

export default function DashboardClientLayout({
  children,
  auditorOrganizationScans,
}: {
  children: React.ReactNode;
  auditorOrganizationScans: MyOrganizationScan[];
}) {
  const { user, logout } = useAuth();
  const {
    activeOrg,
    validationRequest,
    requestValidation,
    closeValidation,
    organizations,
  } = useOrganization();
  const [value, setValue] = React.useState("");
  const pathname = usePathname();
  const searchParams = useSearchParams();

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

  const navItems = {
    main: [
      { title: "Dashboard", url: "/dashboard", icon: <MonitorCloud className="text-emerald-400" /> },
      { title: "Last Scan Details", url: "/dashboard/delta-log", icon: <ChartAreaIcon className="text-emerald-400" /> },
    ],
    config: organizations.map((org) => ({
      title: org.organization_name,
      url: `/dashboard/organization?orgId=${org.organization_id}`,
    })),
    domains: organizations.map((org) => ({
      title: org.organization_name,
      url: `/dashboard/delta-log?targetId=${org.last_scan_id || org.organization_id}`,
    })),
    footer: [{ title: "About this Project", url: "/about" }],
  };
  const myOrganizations = auditorOrganizationScans.map((scan) => ({
    title: scan.targetRoot,
    url: `/dashboard/delta-log?targetId=${scan.scanId}`,
  }));

  const handleLogout = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    logout();
    await logoutAction();
  };

  if (!user) {
    return <SidebarWithNoUser user={user} />;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon" side="left" className="border-r border-zinc-800 bg-black font-mono">

        {/* Header estilo consola */}
        <SidebarHeader className="h-14 flex items-center px-4 border-b border-zinc-800 bg-black">
          <div className="flex items-center gap-2 font-semibold">
            <div className="w-2.5 h-2.5 bg-emerald-500 animate-pulse rounded-none group-data-[collapsible=icon]:hidden" />
            <span className="tracking-wider text-white font-bold font-mono group-data-[collapsible=icon]:hidden uppercase text-xs">
              RADAR <span className="text-emerald-500">{"//"}</span> CORE
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent className="bg-black text-zinc-300">
          <NavLinksItems
            sidebarLabel="Control Panel"
            arrLength={0}
            sectionArr={navItems.main}
            checkIsActive={checkIsActive}
          />
          <SidebarSeparator className="bg-zinc-900" />

          {user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL && activeOrg?.verified === 0 && activeOrg.granted_role !== USER_ROLES.INTERNAL_OWNER && (
            <OwnerShipWarn activeOrg={activeOrg} requestValidation={requestValidation} />
          )}

          {user.tenant_type === TENANT_TYPES.COMPANY_INTERNAL &&
            activeOrg?.granted_role === USER_ROLES.INTERNAL_OWNER && (
              <NavLinksItems
                arrLength={navItems.domains.length}
                sidebarLabel="My Organization Panel"
                sectionArr={navItems.config}
                checkIsActive={checkIsActive}
              />
            )}

          {user.tenant_type === TENANT_TYPES.COMPANY_INTERNAL && (
            <SidebarGroup>
              <Card className="border-zinc-800 bg-zinc-950 text-zinc-200 rounded-none shadow-[0_0_15px_rgba(0,0,0,0.8)]">
                <CardContent className="space-y-3 p-3">
                  <Input
                    placeholder="new organization url"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    className="border-zinc-800 bg-black text-white rounded-none font-mono text-xs focus-visible:ring-emerald-500 placeholder:text-zinc-700 h-8"
                  />
                  <Button
                    disabled={!value}
                    size="sm"
                    className="w-full bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-xs h-8 transition-colors font-mono rounded-none disabled:bg-zinc-900 disabled:text-zinc-600 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                    onClick={() => {
                      if (value) {
                        requestValidation(
                          value,
                          "Verify this organization's technical ownership to unlock its features.",
                        );
                      }
                    }}
                  >
                    + New Organization
                  </Button>
                </CardContent>
              </Card>
            </SidebarGroup>
          )}

          {user.tenant_type === TENANT_TYPES.MSSP_AUDITOR && (
            <NavLinksItems
              arrLength={myOrganizations.length}
              sidebarLabel="My Organizations"
              sectionArr={myOrganizations}
              checkIsActive={checkIsActive}
            />
          )}
        </SidebarContent>

        <SidebarFooter className="border-t border-zinc-800 bg-black text-zinc-400">
          <SidebarGroupLabel className="text-zinc-600 uppercase text-[10px] tracking-widest font-mono">{"// System"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.footer.map((item) => (
                <SidebarMenuItem
                  key={item.title}
                  className="group-data-[collapsible=icon]:hidden font-mono text-xs"
                >
                  <SidebarMenuButton asChild isActive={checkIsActive(item.url)} className="rounded-none hover:bg-zinc-900 hover:text-emerald-400 data-[active=true]:bg-zinc-900 data-[active=true]:text-emerald-400">
                    <PrefetchLink url={item.url} name={item.title} className="" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator className="bg-zinc-900" />
          <SidebarMenuButton
            onClick={handleLogout}
            className="rounded-none hover:bg-zinc-900 hover:text-rose-400 text-zinc-400 font-mono text-xs transition-colors"
          >
            <LogOut className="size-3.5 shrink-0 ml-1 text-rose-500 group-data-[collapsible=icon]:hidden" />
            <span className="truncate group-data-[collapsible=icon]:hidden">{user.email}</span>
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      <div className="flex-1 w-full overflow-x-hidden bg-black text-white font-mono min-h-screen">
        {children}
      </div>

      {user.tenant_type !== TENANT_TYPES.MSSP_AUDITOR && (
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