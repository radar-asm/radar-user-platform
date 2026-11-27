"use client";
import { MyOrganizationScan, OrganizationDTO, OrganizationValidationRequest } from '@/app/types';
import { OrganizationIdParamSchema, OrganizationIdSchema, OrganizationListResponseSchema } from '@/lib/organizations/contracts';
import { useParams, usePathname, useRouter } from "next/navigation";
import React, { createContext, useCallback, useContext, useEffect, useState, useTransition } from "react";
import { useAuth } from './AuthContext';

interface OrganizationContextValue {
  organizations: OrganizationDTO[];
  activeOrg: OrganizationDTO | null;
  setActiveOrgId: (orgId: number | null) => void;
  isLoading: boolean;
  hasLoadError: boolean;
  refreshOrganizations: () => Promise<void>;
  auditorOrganizationScans: MyOrganizationScan[];
  validationRequest: OrganizationValidationRequest | null;
  requestValidation: (domain: string, message: string) => void;
  closeValidation: () => void;
}
interface OrganizationProviderProps {
  children: React.ReactNode;
  auditorOrganizationScans?: MyOrganizationScan[];
}

const OrganizationContext = createContext<OrganizationContextValue | undefined>(undefined);

export function OrganizationProvider({
  children,
  auditorOrganizationScans = [],
}: OrganizationProviderProps) {
  const [organizations, setOrganizations] = useState<OrganizationDTO[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [validationRequest, setValidationRequest] = useState<OrganizationValidationRequest | null>(null);

  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  // 1. La única fuente de verdad es la URL actual
  const parsedActiveOrgId = params?.orgId
    ? OrganizationIdParamSchema.safeParse(params.orgId)
    : null;
  const activeOrgId = parsedActiveOrgId?.success ? parsedActiveOrgId.data : null;
  const currentOrgId = params?.orgId;

  const setActiveOrgId = useCallback((orgId: number | null) => {
    if (orgId !== null && !OrganizationIdSchema.safeParse(orgId).success) return;
    if (orgId === null) {
      router.push("/dashboard");
      return;
    }

    if (currentOrgId && pathname.includes(`/dashboard/${currentOrgId}`)) {
      const nextPath = pathname.replace(`/dashboard/${currentOrgId}`, `/dashboard/${orgId}`);
      router.push(nextPath);
    } else {
      router.push(`/dashboard/${orgId}`);
    }
  }, [router, pathname, currentOrgId]);

  // 3. El fetch solo trae la lista para el selector del Sidebar (ya no adivina cuál está activa)
  const fetchMyOrganizations = useCallback(async () => {
    startTransition(async () => {
      setHasLoadError(false);
      try {
        const response = await fetch("/api/organization", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) throw new Error("Error fetching orgs");

        const data: unknown = await response.json();
        const parsed = OrganizationListResponseSchema.safeParse(data);
        if (!parsed.success) {
          console.error("Invalid organization list response:", parsed.error.issues);
          setHasLoadError(true);
          return;
        }
        const orgList: OrganizationDTO[] = parsed.data.data;
        setOrganizations(orgList);
      } catch (error) {
        console.error("Error fetching organizations:", error);
        setHasLoadError(true);
      }
    });
  }, []);

  useEffect(() => {
    if (user && user.email) {
      fetchMyOrganizations();
    }
  }, [fetchMyOrganizations, user]);

  // 4. Derivás la org activa cruzando la lista con el ID de la URL
  const activeOrg = organizations.find((org) => org.organization_id === activeOrgId) || null;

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
    throw new Error("useOrganization debe usarse dentro de un OrganizationProvider");
  }
  return context;
}