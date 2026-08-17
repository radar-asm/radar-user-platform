"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation"; // <-- Sumamos useSearchParams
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
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Organizations {
  data: [
    {
      organization_id: number
      organization_name: string,
      root_domain: string,
      verified: number,
      granted_role: string
      last_scan_id: number
    }
  ]
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const [isLoading, setIsLoading] = React.useState(false);
  const [myOrganizations, setMyOrganizations] = React.useState<Organizations['data'] | []>([]);
  const { user, logout } = useAuth();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const fetchMyOrganizations = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/organizations", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Error fetching organizations: ${response.statusText}`);
      }

      const data = await response.json();
      setMyOrganizations(data.data || []);
    } catch (error) {
      console.error("Error fetching organizations:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyOrganizations();
  }, [fetchMyOrganizations]);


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
        <p className="text-lg font-semibold text-gray-500">Loading...</p>
      </div>
    );
  }

  const NAV_ITEMS = {
    main: [
      { title: "Dashboard", url: "/dashboard" },
      { title: "Last Scan Details", url: "/dashboard/delta-log" },
    ],
    config: [
      { title: "API", url: "/config/integrations" },
    ],
    Domains: [
      ...myOrganizations.map((org) => ({
        title: org.organization_name,
        url: `/dashboard/delta-log?targetId=${org.last_scan_id}`,
      })),
    ],
    footer: [
      { title: "About this Project", url: "/about" },
    ],
  };

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    logout();
    await logoutAction();
  };

  return (
    <SidebarProvider defaultOpen={true} >
      <Sidebar variant="sidebar" collapsible="icon" side="left">
        <SidebarHeader className="h-14 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2 font-semibold">
            <div className="size-4 rounded-full border-2 border-amber-500 animate-pulse" />
            <span className="tracking-wider text-amber-500 font-bold sm:display-none">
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
                      <Link href={item.url} className="font-medium">
                        {item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />

          <SidebarGroup className="max-h-60 overflow-y-auto">
            <SidebarGroupLabel>
              Details By Organization
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.Domains.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                      <Link href={item.url} className="font-medium">
                        {item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />

          <SidebarGroup>
            <SidebarGroupLabel>Integrations</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.config.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                      <Link href={item.url} className="font-medium">
                        {item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className=" border-t border-sidebar-border">
          <SidebarGroupLabel>About</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.footer.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                    <Link href={item.url} className="font-medium">
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator />
          <SidebarMenuButton onClick={(e) => onSubmit(e)}>
            {user?.email}
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col min-h-svh bg-black">
        <SidebarTrigger className="ml-3 md:hidden" />
        <div className="flex-1 p-6 overflow-y-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}