"use client";
import type {
  MyOrganizationScan,
  OrganizationDTO,
  OrganizationValidationRequest,
} from "@/app/types";
import {
  OrganizationIdParamSchema,
  OrganizationIdSchema,
  OrganizationListResponseSchema,
} from "@/lib/organizations/contracts";
import { useParams, usePathname, useRouter } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useTransition,
} from "react";
import type { Route } from "next";
import { useAuth } from "./AuthContext";

async function fetchOrganizationList(): Promise<OrganizationDTO[]> {
  const response = await fetch("/api/organization", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error("Error fetching organizations");

  const data: unknown = await response.json();
  const parsed = OrganizationListResponseSchema.safeParse(data);
  if (!parsed.success) {
    console.error("Invalid organization list response:", parsed.error.issues);
    throw new Error("Invalid organization list response");
  }

  return parsed.data.data;
}

function getOrganizationPath(
  pathname: string,
  currentOrgId: string | undefined,
  nextOrgId: number,
): Route<OrganizationDashboardRoute> {
  let organizationPath: string;
  if (!currentOrgId || !pathname.includes(`/dashboard/${currentOrgId}`)) {
    organizationPath = `/dashboard/${String(nextOrgId)}`;
  } else {
    const dashboardPath = `/dashboard/${String(nextOrgId)}`;
    const currentDashboardPath = `/dashboard/${currentOrgId}`;
    const nestedPath = pathname.slice(currentDashboardPath.length);

    switch (nestedPath) {
      case "/cve-inventory":
      case "/delta-log":
      case "/invitation":
      case "/organization":
      case "/organization/accept":
      case "/platform-pricing":
        organizationPath = `${dashboardPath}${nestedPath}`;
        break;
      default:
        organizationPath = dashboardPath;
    }
  }

  if (!isOrganizationDashboardRoute(organizationPath)) {
    throw new Error("Unable to create a valid organization dashboard route.");
  }
  return organizationPath;
}

type OrganizationDashboardRoute =
  | `/dashboard/${string}`
  | `/dashboard/${string}/cve-inventory`
  | `/dashboard/${string}/delta-log`
  | `/dashboard/${string}/invitation`
  | `/dashboard/${string}/organization`
  | `/dashboard/${string}/organization/accept`
  | `/dashboard/${string}/platform-pricing`;

function isOrganizationDashboardRoute(
  path: string,
): path is Route<OrganizationDashboardRoute> {
  return /^\/dashboard\/[^/?#]+(?:\/(?:cve-inventory|delta-log|invitation|organization(?:\/accept)?|platform-pricing))?$/.test(
    path,
  );
}

function useActiveOrganization(organizations: OrganizationDTO[]) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const routeOrgId = params["orgId"];
  const currentOrgId = typeof routeOrgId === "string" ? routeOrgId : undefined;
  const parsedActiveOrgId = currentOrgId
    ? OrganizationIdParamSchema.safeParse(currentOrgId)
    : null;
  const activeOrgId = parsedActiveOrgId?.success
    ? parsedActiveOrgId.data
    : null;
  const activeOrg =
    organizations.find((org) => org.organization_id === activeOrgId) ?? null;

  const setActiveOrgId = useCallback(
    (orgId: number | null) => {
      if (orgId !== null && !OrganizationIdSchema.safeParse(orgId).success)
        return;
      router.push(
        orgId === null
          ? "/dashboard"
          : getOrganizationPath(pathname, currentOrgId, orgId),
      );
    },
    [router, pathname, currentOrgId],
  );

  return { activeOrg, setActiveOrgId };
}

interface OrganizationContextValue {
  organizations: OrganizationDTO[];
  activeOrg: OrganizationDTO | null;
  setActiveOrgId: (orgId: number | null) => void;
  isLoading: boolean;
  hasLoadError: boolean;
  refreshOrganizations: () => void;
  auditorOrganizationScans: MyOrganizationScan[];
  validationRequest: OrganizationValidationRequest | null;
  requestValidation: (domain: string, message: string) => void;
  closeValidation: () => void;
}
interface OrganizationProviderProps {
  children: React.ReactNode;
  auditorOrganizationScans?: MyOrganizationScan[];
}

const OrganizationContext = createContext<OrganizationContextValue | undefined>(
  undefined,
);

export function OrganizationProvider({
  children,
  auditorOrganizationScans = [],
}: OrganizationProviderProps) {
  const [organizations, setOrganizations] = useState<OrganizationDTO[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [validationRequest, setValidationRequest] =
    useState<OrganizationValidationRequest | null>(null);

  const { user } = useAuth();
  const { activeOrg, setActiveOrgId } = useActiveOrganization(organizations);

  const fetchMyOrganizations = useCallback(() => {
    startTransition(async () => {
      setHasLoadError(false);
      try {
        setOrganizations(await fetchOrganizationList());
      } catch (error) {
        console.error("Error fetching organizations:", error);
        setHasLoadError(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!user?.email) return;
    fetchMyOrganizations();
  }, [fetchMyOrganizations, user]);

  const requestValidation = useCallback((domain: string, message: string) => {
    setValidationRequest({ domain, message });
  }, []);

  const closeValidation = useCallback(() => {
    setValidationRequest(null);
  }, []);

  return (
    <OrganizationContext.Provider
      value={{
        organizations,
        auditorOrganizationScans,
        activeOrg,
        setActiveOrgId,
        isLoading: isPending,
        hasLoadError,
        refreshOrganizations: fetchMyOrganizations,
        validationRequest,
        requestValidation,
        closeValidation,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error(
      "useOrganization debe usarse dentro de un OrganizationProvider",
    );
  }
  return context;
}
