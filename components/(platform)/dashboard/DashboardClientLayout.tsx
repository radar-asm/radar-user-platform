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

import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useOrganization } from "@/context/organizationProvider";
import { ChartAreaIcon, LogOut, MonitorCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import SidebarWithNoUser from "./SidebarWithoutUser";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import dynamic from "next/dynamic";
import { NavLinksItems, OwnerShipWarn } from "./SidebarClientComponents";
import { TENANT_TYPES, USER_ROLES } from '@/helpers/dictionary';
import type { MyOrganizationScan } from '@/app/types';
import { logoutAction } from '@/app/actions';

const OrgValidationModal = dynamic(
  () => import("@/components/(platform)/dashboard/OrgValidationModal"),
  {
    ssr: false,
    loading: () => <span className="font-sans text-xs text-blue-600 font-medium">Loading modal...</span>,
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
      { title: "Dashboard", url: "/dashboard", icon: <MonitorCloud className="text-blue-600 size-4" /> },
      { title: "Last Scan Details", url: "/dashboard/delta-log", icon: <ChartAreaIcon className="text-blue-600 size-4" /> },
    ],
    config: organizations.map((org) => ({
      title: org.organization_name,
      url: `/dashboard/organization?orgId=${org.organization_id}`,
    })),
    domains: organizations.map((org) => ({
      title: org.organization_name,
      url: `/dashboard/delta-log?targetId=${org.last_scan_id || org.organization_id}`,
    })),
    // footer: [
    //   // { title: "About this Project", url: "/about" }
    // ],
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
      <Sidebar variant="sidebar" collapsible="icon" side="left" className="border-r border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm">

        {/* Header estilo enterprise limpio */}
        <SidebarHeader className="h-14 flex items-center px-4 border-b border-slate-100 bg-white group-data-[collapsible=icon]:hidden">
          <div className="flex items-center gap-2.5 font-bold">
            <div className="size-3 rounded-full bg-blue-600 animate-pulse shadow-sm group-data-[collapsible=icon]:hidden" />
            <span className="tracking-wider text-[#1a1f26] font-bold font-sans group-data-[collapsible=icon]:hidden uppercase text-xs">
              RADAR <span className="text-blue-600">{"//"}</span> CORE
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent className="bg-white text-slate-600 pt-2">
          <NavLinksItems
            sidebarLabel="Control Panel"
            arrLength={0}
            sectionArr={navItems.main}
            checkIsActive={checkIsActive}
          />
          <SidebarSeparator className="bg-slate-100 my-2" />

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
            <SidebarGroup className="px-2">
              <Card className="border-slate-200/80 bg-slate-50/70 text-slate-700 rounded-2xl shadow-xs">
                <CardContent className="space-y-3 p-3.5">
                  <Input
                    placeholder="new organization url"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    className="border-slate-200 bg-white text-slate-700 rounded-xl font-sans text-xs focus-visible:ring-blue-600 placeholder:text-slate-400 h-9 shadow-xs"
                  />
                  <Button
                    disabled={!value}
                    size="sm"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs h-9 transition-all font-sans rounded-xl disabled:bg-slate-800 disabled:text-slate-400 shadow-sm cursor-pointer"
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

        {/* Footer estilo enterprise limpio */}
        <SidebarFooter className="border-t border-slate-100 text-slate-500 bg-white p-3">
          <SidebarGroupLabel className="text-slate-400 uppercase text-[10px] tracking-wider font-sans px-2">System</SidebarGroupLabel>
          <SidebarGroupContent>
            {/* <SidebarMenu className="space-y-0.5">
              {navItems.footer.map((item) => (
                <SidebarMenuItem
                  key={item.title}
                  className="group-data-[collapsible=icon]:hidden font-sans text-xs"
                >
                  <SidebarMenuButton asChild isActive={checkIsActive(item.url)} className="rounded-xl text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 data-[active=true]:font-semibold font-sans transition-colors h-9 px-3">
                    <PrefetchLink url={item.url} name={item.title} className="" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu> */}
          </SidebarGroupContent>
          <SidebarSeparator className="bg-slate-100 my-2" />
          <SidebarMenuButton
            onClick={handleLogout}
            className="rounded-xl hover:bg-slate-100 hover:text-rose-600 text-slate-600 font-sans text-xs transition-colors h-9 px-2 cursor-pointer"
          >
            <LogOut className="size-3.5 shrink-0 ml-1 text-slate-400 group-data-[collapsible=icon]:hidden" />
            <span className="truncate group-data-[collapsible=icon]:hidden font-medium">{user.email}</span>
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      <div className="flex-1 w-full overflow-x-hidden bg-[#f2f4f7] text-[#1a1f26] font-sans min-h-screen flex flex-col">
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