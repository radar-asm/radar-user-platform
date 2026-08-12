"use client";

import * as React from "react";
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

const NAV_ITEMS = {
  main: [
    { title: "Dashboard", url: "/dashboard" },
    { title: "Delta Log", url: "/dashboard/delta-log" },
    //  {title: "Filters",url:"/dashboard/filters"}
  ],
  // config: [
  //   // { title: "Organization", url: "/config/organization" },
  //   // { title: "Billing", url: "/config/billing" },
  //   // { title: "Integrations / API", url: "/config/integrations" },
  // ],
  user: [
    // { title: "My Profile", url: "/user/profile" },
    { title: "My Domains", url: "/user/actives-domains" },
    // { title: "Integrations / API", url: "/config/integrations" },
  ],
  footer: [
    // { title: "Settings", url: "/setting" },
    { title: "Get Help", url: "/help" },
  ],
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    await logoutAction();
  };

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
                      <a href={item.url} className="font-medium">
                        {item.title}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          {/* Grupo: Configuración */}
          {/* <SidebarGroup>
            <SidebarGroupLabel>Config</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.config.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <a href={item.url} className="font-medium">
                        {item.title}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup> */}
          <SidebarSeparator />
          {/* Grupo: Configuración */}
          <SidebarGroup>
            <SidebarGroupLabel>User</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.user.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <a href={item.url} className="font-medium">
                        {item.title}
                      </a>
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
