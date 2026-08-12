"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

interface Organizations {
  data: [
    {
      organization_id: number
      organization_name: string,
      root_domain: string,
      verified: number,
      granted_role: string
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
    // config: [
    //   // { title: "Organization", url: "/config/organization" },
    //   // { title: "Billing", url: "/config/billing" },
    //   // { title: "Integrations / API", url: "/config/integrations" },
    // ],
    Domains: [
      ...myOrganizations.map((org) => ({
        title: org.organization_name,
        url: `/dashboard/delta-log/?targetId=${org.organization_id}`,
      })),
    ],
    footer: [

      { title: "Get Help", url: "/help" },
    ],
  };

  const pathname = usePathname();

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    await logoutAction();
  };

  console.log("myOrganizations:", myOrganizations);


  return (
    <SidebarProvider defaultOpen={true}>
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
            <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.main.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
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
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel>
              Details By Organization
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.Domains.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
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


        {/* 3. FOOTER: ACCIONES Y PERFIL DE USUARIO */}
        <SidebarFooter className="gap-4 p-4 border-t border-sidebar-border">
          {/* Menú plano superior del footer (Settings, Help, Search) */}
          <SidebarMenu>
            {NAV_ITEMS.footer.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  size="sm"
                  isActive={pathname === item.url}
                >
                  <a
                    href={item.url}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {item.title}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <SidebarMenuButton onClick={(e) => onSubmit(e)}>Exit</SidebarMenuButton>
          <SidebarSeparator />

          {/* Información de la sesión del usuario (Mockeado) */}
          <div className="flex items-center justify-between w-full p-1 rounded-lg hover:bg-sidebar-accent transition-colors duration-200">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-8 rounded-full border border-sidebar-border bg-muted shrink-0" />
              <div className="flex flex-col min-w-0 text-left">
                <span className="text-sm font-semibold truncate text-foreground">
                  ehaden
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  m@example.com
                </span>
              </div>
            </div>

          </div>
        </SidebarFooter>
      </Sidebar>

      {/* 4. CONTENEDOR DE PÁGINAS (RIEL DERECHO) */}

      <SidebarInset className="flex flex-col min-h-svh bg-black">
        <SidebarTrigger className="ml-3 md:hidden" />
        <div className="flex-1 p-6 overflow-y-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
