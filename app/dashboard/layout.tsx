"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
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
} from "@/components/ui/sidebar"

// JSON estático para renderizar la navegación sin duplicar HTML
const NAV_ITEMS = {
  main: [
    { title: "DASHBOARD", url: "/dashboard" },
    { title: "DELTA LOG", url: "/dashboard/delta-log" },
    { title: "INTEGRATIONS / API", url: "/dashboard/integrations" },
  ],
  config: [
    { title: "ORGANIZATION", url: "/dashboard/organization" },
    { title: "BILLING", url: "/dashboard/billing" },
    { title: "HELP", url: "/dashboard/help" },
  ],
  footer: [
    { title: "Settings", url: "/dashboard/settings" },
    { title: "Get Help", url: "/dashboard/support" },
    { title: "Search", url: "/dashboard/search" },
  ],
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <SidebarProvider defaultOpen={true}>
      {/* 1. COMPONENTE SIDEBAR LEÍDO DE TU ARCHIVO */}
      <Sidebar variant="sidebar" collapsible="icon" side="left">
        
        {/* HEADER: Nombre del software con la estética de Radar */}
        <SidebarHeader className="h-14 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2 font-semibold">
            {/* Círculo dorado que emula tu nuevo logo */}
            <div className="size-4 rounded-full border-2 border-amber-500 animate-pulse" />
            <span className="tracking-wider text-amber-500 font-bold">RADAR</span> 
            <SidebarTrigger className="-ml-1" />
          </div>
        </SidebarHeader>

        {/* 2. CONTENIDO INTERMEDIO: SECCIONES MOCKEADAS */}
        <SidebarContent>
          {/* Grupo: Dashboard principal */}
          <SidebarGroup>
            <SidebarGroupLabel>DASHBOARD</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.main.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === item.url}
                    >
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
          <SidebarGroup>
            <SidebarGroupLabel>CONFIG</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.config.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === item.url}
                    >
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
                <SidebarMenuButton asChild size="sm" isActive={pathname === item.url}>
                  <a href={item.url} className="text-muted-foreground hover:text-foreground">
                    {item.title}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>

          <SidebarSeparator />

          {/* Información de la sesión del usuario (Mockeado) */}
          <div className="flex items-center justify-between w-full p-1 rounded-lg hover:bg-sidebar-accent transition-colors duration-200">
            <div className="flex items-center gap-3 min-w-0">
              {/* Círculo vacío que representa la foto del usuario de Shadcn */}
              <div className="size-8 rounded-full border border-sidebar-border bg-muted shrink-0" />
              
              {/* Textos del usuario truncados para que no rompan la UI colapsada */}
              <div className="flex flex-col min-w-0 text-left">
                <span className="text-sm font-semibold truncate text-foreground">
                  ehaden
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  m@example.com
                </span>
              </div>
            </div>
            
            {/* Los 3 puntos decorativos simulando una ventana de contexto */}
            <div className="flex gap-0.5 px-2 py-1 text-muted-foreground cursor-pointer hover:text-foreground">
              <span className="text-xs font-bold leading-none">•</span>
              <span className="text-xs font-bold leading-none">•</span>
              <span className="text-xs font-bold leading-none">•</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      {/* 4. CONTENEDOR DE PÁGINAS (RIEL DERECHO) */}
      <SidebarInset className="flex flex-col min-h-svh bg-black">
 
        {/* Contenedor dinámico donde Next.js va a inyectar app/dashboard/page.tsx */}
        <div className="flex-1 p-6 overflow-y-auto">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
