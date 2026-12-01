"use client";

import { logoutAction } from '@/app/actions';
import type { MyOrganizationScan, OrganizationDTO } from '@/app/types';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenuButton,
  SidebarProvider,
  SidebarSeparator
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useOrganization } from "@/context/organizationProvider";
import { TENANT_TYPES, USER_ROLES } from '@/helpers/dictionary';
import {
  Building2,
  History,
  LayoutGrid,
  ListChecks,
  LogOut,
  Plus,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useParams, usePathname } from "next/navigation";
import * as React from "react";
import { NavLinksItems, OwnerShipWarn } from "./SidebarClientComponents";
import SidebarWithNoUser, { Skeleton } from "./SidebarWithoutUser";

const OrgValidationModal = dynamic(
  () => import("@/components/(platform)/dashboard/OrgValidationModal"),
  {
    ssr: false,
    loading: () => <span className="font-sans text-xs text-blue-600 font-medium">Loading modal...</span>,
  },
);


function getMockInvitedOrganizations(auditorOrganizationScans: MyOrganizationScan[]): OrganizationDTO[] {
  const firstScannedOrganization = auditorOrganizationScans[0];
  if (!firstScannedOrganization) return [];

  return [{
    organization_id: firstScannedOrganization.organizationId,
    organization_name: firstScannedOrganization.organizationName ?? firstScannedOrganization.targetRoot,
    root_domain: firstScannedOrganization.targetRoot,
    granted_role: "external_auditor",
    verified: 1,
  }];
}

export default function DashboardClientLayout({
  children,
  auditorOrganizationScans,
}: {
  children: React.ReactNode;
  auditorOrganizationScans: MyOrganizationScan[];
}) {
  const { user, logout } = useAuth();
  const [domainInput, setDomainInput] = React.useState("");
  const {
    activeOrg,
    setActiveOrgId,
    validationRequest,
    requestValidation,
    closeValidation,
    organizations,
    hasLoadError: organizationLoadError,
  } = useOrganization();

  console.log({ auditorOrganizationScans })
  const pathname = usePathname();
  const params = useParams();

  // Usamos el orgId de la URL (fallback al activeOrg si aún está resolviendo)
  const currentOrgId = (params?.orgId as string) || activeOrg?.organization_id?.toString() || "";

  const checkIsActive = (itemUrl: string) => {
    return pathname === itemUrl;
  };


  const isAuditor = user?.tenant_type === TENANT_TYPES.MSSP_AUDITOR;

  const deltaLogUrl = activeOrg?.last_scan_id ? `/dashboard/${currentOrgId}/delta-log?targetId=${activeOrg.last_scan_id}` : `/dashboard/${currentOrgId}/delta-log`;
  const auditorOrgScanId = auditorOrganizationScans.find((org) => org.organizationId.toString() === currentOrgId)?.scanId
  console.log({ auditorOrgScanId, currentOrgId, auditorOrganizationScans });
  const auditorDeltaLogUrl = auditorOrgScanId ? `/dashboard/${currentOrgId}/delta-log?targetId=${auditorOrgScanId}` : `/dashboard/${currentOrgId}/delta-log`;
  console.log(auditorDeltaLogUrl)

  const deltaUrl = isAuditor ? auditorDeltaLogUrl : deltaLogUrl;
  const canReadCveInventory =
    activeOrg !== null &&
    ["viewer", "internal_owner", "external_auditor"].includes(activeOrg.granted_role);

  // Navigation links are exposed only for organization memberships allowed by the API.
  const platformNavItems = React.useMemo(() => {
    if (!currentOrgId) return [];

    const items = [
      {
        title: "Overview & Risk",
        url: `/dashboard/${currentOrgId}`,
        icon: <LayoutGrid className="size-4" />,
      },
      {
        title: "Scan History & Deltas",
        url: deltaUrl,
        icon: <History className="size-4" />,
      },
    ];

    if (canReadCveInventory) {
      items.push({
        title: "CVE Inventory",
        url: `/dashboard/${currentOrgId}/cve-inventory`,
        icon: <ListChecks className="size-4" />,
      });
    }

    // Team & Access remains restricted to company workspaces.
    if (user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL) {
      items.push({
        title: "Team & Access",
        url: `/dashboard/${currentOrgId}/organization`,
        icon: <Users className="size-4" />,
      });
    }

    return items;
  }, [currentOrgId, deltaUrl, canReadCveInventory, user?.tenant_type]);


  const handleLogout = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    await logoutAction();
    logout();
  };


  const invitedOrganizations = isAuditor
    ? organizations.length > 0
      ? organizations
      : getMockInvitedOrganizations(auditorOrganizationScans)
    : [];
  const invitedOrganizationIds = new Set(invitedOrganizations.map((org) => org.organization_id));
  const historicalOrganizations = auditorOrganizationScans.filter(
    (org) => !invitedOrganizationIds.has(org.organizationId),
  );

  const handleOpenAddOrgValidation = () => {
    const normalizedDomain = domainInput.trim();
    requestValidation(
      normalizedDomain,
      "Enter your domain and verify technical ownership to add a new workspace."
    );
  };

  if (!user) {
    return <SidebarWithNoUser />;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon" side="left" className="border-r border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm">

        {/* Header estilo enterprise limpio */}
        <SidebarHeader className="h-14 flex items-center justify-center px-4 border-b border-slate-100 bg-white group-data-[collapsible=icon]:hidden">

          <div className="flex items-center justify-center gap-2.5 font-bold">
            <div className="size-3 shrink-0 rounded-full bg-blue-600 animate-pulse shadow-sm" />
            <span className="tracking-wider text-[#1a1f26] font-bold font-sans uppercase text-xs text-center">
              RADAR <span className="text-blue-600">{"//"}</span> CORE
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent className="bg-white text-slate-600 pt-3">
          {organizationLoadError && (
            <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700"
              >
                Unable to load organizations. The service response could not be validated. Refresh to retry.
              </div>
            </SidebarGroup>
          )}

          {/* WORKSPACE SELECTOR */}
          {isAuditor ? (
            invitedOrganizations.length > 0 || historicalOrganizations.length > 0 ? (
              <>
                <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
                  <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-1">
                    Active Workspace
                  </SidebarGroupLabel>
                  <Select
                    value={currentOrgId}
                    onValueChange={(val) => setActiveOrgId(Number(val))}
                  >
                    <SelectTrigger className="w-full h-9 rounded-xl border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 shadow-2xs focus:ring-blue-600">
                      <div className="flex items-center gap-2 truncate">
                        <Building2 className="size-3.5 text-blue-600 shrink-0" />
                        <SelectValue placeholder="Select workspace" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200">
                      {invitedOrganizations.length > 0 && (
                        <SelectGroup>
                          <SelectLabel className="px-2 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                            Invited organizations
                          </SelectLabel>
                          {invitedOrganizations.map((org) => (
                            <SelectItem
                              key={org.organization_id}
                              value={org.organization_id.toString()}
                              className="bg-blue-50/80 text-xs font-semibold text-blue-900 focus:bg-blue-100 focus:text-blue-950"
                            >
                              <span className="flex w-full items-center justify-between gap-3">
                                <span className="truncate">{org.organization_name}</span>
                                <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-blue-700">
                                  Invited
                                </span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      )}

                      {historicalOrganizations.length > 0 && (
                        <>
                          {invitedOrganizations.length > 0 && <SelectSeparator className="my-1 bg-slate-200" />}
                          <SelectGroup>
                            <SelectLabel className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Scan history
                            </SelectLabel>
                            {historicalOrganizations.map((org) => (
                              <SelectItem
                                key={org.organizationId}
                                value={org.organizationId.toString()}
                                className="text-xs font-medium"
                              >
                                {org.organizationName ?? org.targetRoot}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </SidebarGroup>
                <SidebarSeparator className="bg-slate-100 my-1" />
              </>
            ) : null
          ) : organizations.length > 0 ? (
            <>
              <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
                <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-1">
                  Active Workspace
                </SidebarGroupLabel>
                <Select
                  value={currentOrgId}
                  onValueChange={(val) => setActiveOrgId(Number(val))}
                >
                  <SelectTrigger className="w-full h-9 rounded-xl border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 shadow-2xs focus:ring-blue-600">
                    <div className="flex items-center gap-2 truncate">
                      <Building2 className="size-3.5 text-blue-600 shrink-0" />
                      <SelectValue placeholder={organizations.length === 0 ? "Loading workspaces..." : "Select workspace"} />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    {organizations.map((org) => (
                      <SelectItem
                        key={org.organization_id}
                        value={org.organization_id.toString()}
                        className="text-xs font-medium cursor-pointer"
                      >
                        {org.organization_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SidebarGroup>
              <SidebarSeparator className="bg-slate-100 my-1" />
            </>
          ) : user.tenant_type === TENANT_TYPES.COMPANY_INTERNAL ? (
            <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-1">
                Active Workspace
              </SidebarGroupLabel>
              <Skeleton className="h-9 w-full rounded-xl bg-slate-100 animate-pulse" />
            </SidebarGroup>
          ) : null}

          {/* NAVEGACIÓN PRINCIPAL (Los 3 links de la referencia) */}
          {platformNavItems.length > 0 && (
            <NavLinksItems
              sidebarLabel="Platform"
              arrLength={platformNavItems.length}
              sectionArr={platformNavItems}
              checkIsActive={checkIsActive}
            />
          )}

          {/* AVISO DE OWNERSHIP SI NO ESTÁ VERIFICADA */}
          {user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL &&
            activeOrg?.verified === 0 &&
            activeOrg.granted_role !== USER_ROLES.INTERNAL_OWNER && (
              <OwnerShipWarn activeOrg={activeOrg} requestValidation={requestValidation} />
            )}
        </SidebarContent>

        {/* Footer Add Organization + Logout */}
        <SidebarFooter className="border-t border-slate-100 text-slate-500 bg-white p-3 space-y-2">
          {/* Guest demo sessions are read-only: the API rejects adding organizations. */}
          {user.tenant_type === TENANT_TYPES.COMPANY_INTERNAL && !user.readOnly && (
            <div className="space-y-1.5 group-data-[collapsible=icon]:hidden">
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="example.com"
                aria-label="Organization domain"
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center gap-1.5 rounded-xl border-slate-200 bg-white hover:bg-blue-200 text-slate-700 font-medium text-xs h-9 shadow-2xs cursor-pointer"
                onClick={handleOpenAddOrgValidation}
              >
                <Plus className="size-3.5 text-slate-500" />
                Add Organization
              </Button>
            </div>
          )}

          {/** LOG OUT  */}
          <SidebarMenuButton
            onClick={handleLogout}
            className="rounded-xl hover:bg-slate-100 hover:text-rose-600 text-slate-600 font-sans text-xs transition-colors h-9 px-2 cursor-pointer"
          >
            <LogOut className="size-3.5 shrink-0 ml-1 text-slate-400 group-data-[collapsible=icon]:hidden" />
            <span className="truncate group-data-[collapsible=icon]:hidden font-medium">{user.email}</span>
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>

      <div className="flex-1 w-full m-auto overflow-x-hidden bg-[#f2f4f7] text-[#1a1f26] font-sans min-h-screen flex flex-col">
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