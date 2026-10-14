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
import { logoutAction } from "../actions";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useOrganization } from "@/context/organizationProvider";
import { ChartAreaIcon, LogOut, MonitorCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import SidebarWithNoUser from "./dashboard/SidebarWithoutUser";
import PrefetchLink from "@/components/link/prefetchLink";
import dynamic from "next/dynamic";
import { NavLinksItems, OwnerShipWarn } from "./dashboard/SidebarClientComponents";

const OrgValidationModal = dynamic(
  () => import("@/components/dashboard/OrgValidationModal"),
  {
    ssr: false,
    loading: () => <span className="font-mono text-xs text-sky-400">Loading...</span>,
  },
);

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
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
      { title: "Dashboard", url: "/dashboard", icon: <MonitorCloud /> },
      { title: "Last Scan Details", url: "/dashboard/delta-log", icon: <ChartAreaIcon /> },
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
          <NavLinksItems
            sidebarLabel="Control Panel"
            arrLength={0}
            sectionArr={navItems.main}
            checkIsActive={checkIsActive}
          />
          <SidebarSeparator />
          {user?.tenant_type === "company_internal" && activeOrg?.verified === 0 && activeOrg.granted_role !== "internal_owner" && (
            <OwnerShipWarn activeOrg={activeOrg} requestValidation={requestValidation} />
          )}

          {user.tenant_type === "company_internal" &&
            activeOrg?.granted_role === "internal_owner" && (
              <NavLinksItems
                arrLength={navItems.domains.length}
                sidebarLabel="My Organization Panel"
                sectionArr={navItems.config}
                checkIsActive={checkIsActive}
              />
            )}

          {user.tenant_type === "company_internal" && (
            <SidebarGroup>
              <Card className="border-amber-500/20 bg-zinc-200/5 text-amber-200 justify-center">
                <CardContent className="space-y-3">
                  <Input
                    placeholder="new organization url here"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                  />
                  <Button
                    disabled={!value}
                    size="sm"
                    className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 font-semibold text-xs h-8 shadow-sm transition-colors font-mono"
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
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarGroupLabel>About</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.footer.map((item) => (
                <SidebarMenuItem
                  key={item.title}
                  className="group-data-[collapsible=icon]:hidden"
                >
                  <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                    <PrefetchLink url={item.url} name={item.title} className="" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator />
          <SidebarMenuButton onClick={handleLogout}>
            <LogOut className="size-3.5 shrink-0 ml-2 group-data-[collapsible=icon]:hidden" />
            <span className="truncate group-data-[collapsible=icon]:hidden">{user.email}</span>
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      {children}

      {user.tenant_type !== "mssp_auditor" && (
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