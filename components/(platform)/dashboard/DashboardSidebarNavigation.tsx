"use client";

import type { ReactNode } from "react";
import type { OrganizationDTO, User } from "@/app/types";
import { SidebarGroup } from "@/components/ui/sidebar";
import { TENANT_TYPES, USER_ROLES } from "@/helpers/dictionary";
import { NavLinksItems, OwnerShipWarn } from "./SidebarClientComponents";

export interface PlatformNavItem {
  title: string;
  url: string;
  icon?: ReactNode;
}

interface DashboardSidebarNavigationProps {
  activeOrg: OrganizationDTO | null;
  organizationLoadError: boolean;
  platformNavItems: PlatformNavItem[];
  pathname: string;
  requestValidation: (domain: string, message: string) => void;
  tenantType: User["tenant_type"];
}

export function DashboardSidebarNavigation({
  activeOrg,
  organizationLoadError,
  platformNavItems,
  pathname,
  requestValidation,
  tenantType,
}: DashboardSidebarNavigationProps) {
  return (
    <>
      {organizationLoadError ? (
        <SidebarGroup className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700"
          >
            Unable to load organizations. The service response could not be
            validated. Refresh to retry.
          </div>
        </SidebarGroup>
      ) : null}
      {platformNavItems.length > 0 ? (
        <NavLinksItems
          sidebarLabel="Platform"
          arrLength={platformNavItems.length}
          sectionArr={platformNavItems}
          checkIsActive={(itemUrl) => pathname === itemUrl}
        />
      ) : null}
      {tenantType === TENANT_TYPES.COMPANY_INTERNAL &&
      activeOrg?.verified === 0 &&
      activeOrg.granted_role !== USER_ROLES.INTERNAL_OWNER ? (
        <OwnerShipWarn
          activeOrg={activeOrg}
          requestValidation={requestValidation}
        />
      ) : null}
    </>
  );
}
