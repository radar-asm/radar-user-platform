"use client";

import type { OrganizationDTO, User } from "@/app/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { Building2 } from "lucide-react";
import type { Dispatch, MouseEventHandler, SetStateAction } from "react";
import { DashboardSidebarFooter } from "./DashboardSidebarFooter";
import {
  DashboardSidebarNavigation,
  type PlatformNavItem,
} from "./DashboardSidebarNavigation";
import { Skeleton } from "./SidebarWithoutUser";

interface OrganizationSelectorProps {
  currentOrgId: string;
  setActiveOrgId: (organizationId: number) => void;
}


function InternalWorkspaceSelector({
  currentOrgId,
  organizations,
  tenantType,
  setActiveOrgId,
}: OrganizationSelectorProps & {
  organizations: OrganizationDTO[];
  tenantType: User["tenant_type"];
}) {
  if (organizations.length === 0) {
    return tenantType === TENANT_TYPES.COMPANY_INTERNAL ? (
      <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-1">
          Active Workspace
        </SidebarGroupLabel>
        <Skeleton className="h-9 w-full rounded-xl bg-slate-100 animate-pulse" />
      </SidebarGroup>
    ) : null;
  }

  return (
    <>
      <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-1">
          Active Workspace
        </SidebarGroupLabel>
        <Select
          value={currentOrgId}
          onValueChange={(value) => {
            setActiveOrgId(Number(value));
          }}
        >
          <SelectTrigger className="w-full h-9 rounded-xl border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 shadow-2xs focus:ring-blue-600">
            <div className="flex items-center gap-2 truncate">
              <Building2 className="size-3.5 text-blue-600 shrink-0" />
              <SelectValue placeholder="Select workspace" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl border-slate-200">
            {organizations.map((organization) => (
              <SelectItem
                key={organization.organization_id}
                value={String(organization.organization_id)}
                className="text-xs font-medium cursor-pointer"
              >
                {organization.organization_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SidebarGroup>
      <SidebarSeparator className="bg-slate-100 my-1" />
    </>
  );
}

interface DashboardSidebarProps {
  activeOrg: OrganizationDTO | null;
  currentOrgId: string;
  domainInput: string;
  onDomainInputChange: Dispatch<SetStateAction<string>>;
  onLogout: MouseEventHandler<HTMLButtonElement>;
  onRequestValidation: (domain: string) => void;
  organizations: OrganizationDTO[];
  organizationLoadError: boolean;
  pathname: string;
  platformNavItems: PlatformNavItem[];
  requestValidation: (domain: string, message: string) => void;
  setActiveOrgId: (organizationId: number) => void;
  user: User;
}

type DashboardSidebarContentProps = Pick<
  DashboardSidebarProps,
  | "activeOrg"
  | "currentOrgId"
  | "organizations"
  | "organizationLoadError"
  | "pathname"
  | "platformNavItems"
  | "requestValidation"
  | "setActiveOrgId"
  | "user"
>;

function DashboardSidebarContent({
  activeOrg,
  currentOrgId,
  organizations,
  organizationLoadError,
  pathname,
  platformNavItems,
  requestValidation,
  setActiveOrgId,
  user,
}: DashboardSidebarContentProps) {
  return (
    <SidebarContent className="bg-white text-slate-600 pt-3">

      <InternalWorkspaceSelector
        currentOrgId={currentOrgId}
        organizations={organizations}
        tenantType={user.tenant_type}
        setActiveOrgId={setActiveOrgId}
      />

      <DashboardSidebarNavigation
        organizationLoadError={organizationLoadError}
        platformNavItems={platformNavItems}
        pathname={pathname}
        activeOrg={activeOrg}
        tenantType={user.tenant_type}
        requestValidation={requestValidation}
      />
    </SidebarContent>
  );
}

export function DashboardSidebar({
  activeOrg,
  currentOrgId,
  domainInput,
  onDomainInputChange,
  onLogout,
  onRequestValidation,
  organizations,
  organizationLoadError,
  pathname,
  platformNavItems,
  requestValidation,
  setActiveOrgId,
  user,
}: DashboardSidebarProps) {
  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      side="left"
      className="border-r border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm"
    >
      <SidebarHeader className="h-14 flex items-center justify-center px-4 border-b border-slate-100 bg-white group-data-[collapsible=icon]:hidden">
        <div className="flex items-center justify-center gap-2.5 font-bold">
          <div className="size-3 shrink-0 rounded-full bg-blue-600 animate-pulse shadow-sm" />
          <span className="tracking-wider text-[#1a1f26] font-bold font-sans uppercase text-xs text-center">
            RADAR <span className="text-blue-600">{"//"}</span> CORE
          </span>
        </div>
      </SidebarHeader>
      <DashboardSidebarContent
        activeOrg={activeOrg}
        currentOrgId={currentOrgId}
        organizations={organizations}
        organizationLoadError={organizationLoadError}
        pathname={pathname}
        platformNavItems={platformNavItems}
        requestValidation={requestValidation}
        setActiveOrgId={setActiveOrgId}
        user={user}
      />
      <DashboardSidebarFooter
        domainInput={domainInput}
        onDomainInputChange={onDomainInputChange}
        onLogout={onLogout}
        onRequestValidation={onRequestValidation}
        user={user}
      />
    </Sidebar>
  );
}
