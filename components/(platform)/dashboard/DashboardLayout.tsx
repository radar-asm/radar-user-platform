"use client";

import { logoutAction } from "@/app/actions";
import type { MyOrganizationScan, OrganizationDTO, User } from "@/app/types";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useOrganization } from "@/context/organizationProvider";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { LayoutGrid, History, ListChecks, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { useParams, usePathname } from "next/navigation";
import * as React from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import type { PlatformNavItem } from "./DashboardSidebarNavigation";
import SidebarWithNoUser from "./SidebarWithoutUser";

const OrgValidationModal = dynamic(
  () => import("@/components/(platform)/dashboard/OrgValidationModal"),
  {
    ssr: false,
    loading: () => (
      <span className="font-sans text-xs text-blue-600 font-medium">
        Loading modal...
      </span>
    ),
  },
);

function getMockInvitedOrganizations(
  auditorOrganizationScans: MyOrganizationScan[],
): OrganizationDTO[] {
  const firstScan = auditorOrganizationScans[0];
  if (!firstScan) return [];

  return [
    {
      organization_id: firstScan.organizationId,
      organization_name: firstScan.organizationName ?? firstScan.targetRoot,
      root_domain: firstScan.targetRoot,
      granted_role: "external_auditor",
      verified: 1,
    },
  ];
}

function getAuditorWorkspaceOptions(
  isAuditor: boolean,
  organizations: OrganizationDTO[],
  auditorOrganizationScans: MyOrganizationScan[],
) {
  const invitedOrganizations = isAuditor
    ? organizations.length > 0
      ? organizations
      : getMockInvitedOrganizations(auditorOrganizationScans)
    : [];
  const invitedOrganizationIds = new Set(
    invitedOrganizations.map((organization) => organization.organization_id),
  );
  const historicalOrganizations = isAuditor
    ? auditorOrganizationScans.filter(
        (scan) => !invitedOrganizationIds.has(scan.organizationId),
      )
    : [];

  return { invitedOrganizations, historicalOrganizations };
}

function getDeltaLogUrl(
  organizationId: string,
  scanId?: number | null,
): string {
  const baseUrl = `/dashboard/${organizationId}/delta-log`;
  return scanId ? `${baseUrl}?targetId=${String(scanId)}` : baseUrl;
}

function createPlatformNavItems(
  organizationId: string,
  deltaUrl: string,
  canReadCveInventory: boolean,
  isCompanyInternal: boolean,
): PlatformNavItem[] {
  if (!organizationId) return [];

  const items: PlatformNavItem[] = [
    {
      title: "Overview & Risk",
      url: `/dashboard/${organizationId}`,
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
      url: `/dashboard/${organizationId}/cve-inventory`,
      icon: <ListChecks className="size-4" />,
    });
  }
  if (isCompanyInternal) {
    items.push({
      title: "Team & Access",
      url: `/dashboard/${organizationId}/organization`,
      icon: <Users className="size-4" />,
    });
  }

  return items;
}

function useDashboardLayoutData(
  user: User | null,
  activeOrg: OrganizationDTO | null,
  organizations: OrganizationDTO[],
  auditorOrganizationScans: MyOrganizationScan[],
) {
  const pathname = usePathname();
  const params = useParams();
  const routeOrgId = params["orgId"];
  const currentOrgId =
    typeof routeOrgId === "string"
      ? routeOrgId
      : activeOrg
        ? String(activeOrg.organization_id)
        : "";
  const isAuditor = user?.tenant_type === TENANT_TYPES.MSSP_AUDITOR;
  const auditorOrgScanId = auditorOrganizationScans.find(
    (organization) => String(organization.organizationId) === currentOrgId,
  )?.scanId;
  const deltaUrl = getDeltaLogUrl(
    currentOrgId,
    isAuditor ? auditorOrgScanId : activeOrg?.last_scan_id,
  );
  const canReadCveInventory =
    activeOrg !== null &&
    ["viewer", "internal_owner", "external_auditor"].includes(
      activeOrg.granted_role,
    );
  const platformNavItems = React.useMemo(
    () =>
      createPlatformNavItems(
        currentOrgId,
        deltaUrl,
        canReadCveInventory,
        user?.tenant_type === TENANT_TYPES.COMPANY_INTERNAL,
      ),
    [currentOrgId, deltaUrl, canReadCveInventory, user?.tenant_type],
  );
  const workspaces = getAuditorWorkspaceOptions(
    isAuditor,
    organizations,
    auditorOrganizationScans,
  );

  return {
    pathname,
    currentOrgId,
    platformNavItems,
    ...workspaces,
  };
}

function useDashboardLogout(logout: () => void) {
  const [, startLogout] = React.useTransition();

  return React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      startLogout(async () => {
        await logoutAction();
        logout();
      });
    },
    [logout, startLogout],
  );
}

interface DashboardAuthenticatedLayoutProps extends ReturnType<
  typeof useDashboardLayoutData
> {
  activeOrg: OrganizationDTO | null;
  children: React.ReactNode;
  closeValidation: () => void;
  domainInput: string;
  onDomainInputChange: React.Dispatch<React.SetStateAction<string>>;
  onLogout: React.MouseEventHandler<HTMLButtonElement>;
  onOpenAddOrgValidation: (domain: string) => void;
  organizationLoadError: boolean;
  organizations: OrganizationDTO[];
  requestValidation: (domain: string, message: string) => void;
  setActiveOrgId: (organizationId: number | null) => void;
  user: User;
  validationRequest: { domain: string; message: string } | null;
}

function DashboardAuthenticatedLayout({
  activeOrg,
  children,
  closeValidation,
  currentOrgId,
  domainInput,
  historicalOrganizations,
  invitedOrganizations,
  onDomainInputChange,
  onLogout,
  onOpenAddOrgValidation,
  organizationLoadError,
  organizations,
  pathname,
  platformNavItems,
  requestValidation,
  setActiveOrgId,
  user,
  validationRequest,
}: DashboardAuthenticatedLayoutProps) {
  return (
    <SidebarProvider defaultOpen>
      <DashboardSidebar
        activeOrg={activeOrg}
        currentOrgId={currentOrgId}
        domainInput={domainInput}
        historicalOrganizations={historicalOrganizations}
        invitedOrganizations={invitedOrganizations}
        onDomainInputChange={onDomainInputChange}
        onLogout={onLogout}
        onRequestValidation={onOpenAddOrgValidation}
        organizations={organizations}
        organizationLoadError={organizationLoadError}
        pathname={pathname}
        platformNavItems={platformNavItems}
        requestValidation={requestValidation}
        setActiveOrgId={setActiveOrgId}
        user={user}
      />
      <div className="flex-1 w-full m-auto overflow-x-hidden bg-[#f2f4f7] text-[#1a1f26] font-sans min-h-screen flex flex-col">
        {children}
      </div>
      {user.tenant_type !== TENANT_TYPES.MSSP_AUDITOR ? (
        <OrgValidationModal
          open={Boolean(validationRequest)}
          onOpenChange={(open) => {
            if (!open) closeValidation();
          }}
          domain={validationRequest?.domain ?? ""}
          message={validationRequest?.message ?? ""}
          onValidated={closeValidation}
        />
      ) : null}
    </SidebarProvider>
  );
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
  const layoutData = useDashboardLayoutData(
    user,
    activeOrg,
    organizations,
    auditorOrganizationScans,
  );
  const onLogout = useDashboardLogout(logout);
  const onOpenAddOrgValidation = React.useCallback(
    (domain: string) => {
      requestValidation(
        domain.trim(),
        "Enter your domain and verify technical ownership to add a new workspace.",
      );
    },
    [requestValidation],
  );

  if (!user) return <SidebarWithNoUser />;

  return (
    <DashboardAuthenticatedLayout
      {...layoutData}
      activeOrg={activeOrg}
      closeValidation={closeValidation}
      domainInput={domainInput}
      onDomainInputChange={setDomainInput}
      onLogout={onLogout}
      onOpenAddOrgValidation={onOpenAddOrgValidation}
      organizationLoadError={organizationLoadError}
      organizations={organizations}
      requestValidation={requestValidation}
      setActiveOrgId={setActiveOrgId}
      user={user}
      validationRequest={validationRequest}
    >
      {children}
    </DashboardAuthenticatedLayout>
  );
}
