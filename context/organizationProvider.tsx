"use client";
import { OrganizationDTO, OrganizationValidationRequest } from '@/app/types';
import { useParams, usePathname, useRouter } from "next/navigation";
import React, { createContext, useCallback, useContext, useEffect, useState, useTransition } from "react";
import { useAuth } from './AuthContext';

interface OrganizationContextValue {
  organizations: OrganizationDTO[];
  activeOrg: OrganizationDTO | null;
  setActiveOrgId: (orgId: number | null) => void;
  isLoading: boolean;
  refreshOrganizations: () => Promise<void>;
  validationRequest: OrganizationValidationRequest | null;
  requestValidation: (domain: string, message: string) => void;
  closeValidation: () => void;
}

const OrganizationContext = createContext<OrganizationContextValue | undefined>(undefined);

export function OrganizationProvider({ children }: { children: React.ReactNode }) {
  const [organizations, setOrganizations] = useState<OrganizationDTO[]>([]);
  const [isPending, startTransition] = useTransition();
  const [validationRequest, setValidationRequest] = useState<OrganizationValidationRequest | null>(null);

  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  // 1. La única fuente de verdad es la URL actual
  const activeOrgId = params?.orgId ? Number(params.orgId) : null;

  // 2. Cambiar de organización ahora simplemente navega a la nueva ruta
  const setActiveOrgId = useCallback((orgId: number | null) => {
    if (orgId === null) {
      router.push("/dashboard");
      return;
    }

    // Si ya estás en /dashboard/2/delta-log y cambiás a la org 5,
    // te mantiene en la misma sub-vista (/dashboard/5/delta-log)
    if (pathname && params?.orgId) {
      const nextPath = pathname.replace(`/dashboard/${params.orgId}`, `/dashboard/${orgId}`);
      router.push(nextPath);
    } else {
      router.push(`/dashboard/${orgId}`);
    }
  }, [router, pathname, params?.orgId]);

  // 3. El fetch solo trae la lista para el selector del Sidebar (ya no adivina cuál está activa)
  const fetchMyOrganizations = useCallback(async () => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/organization", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) throw new Error("Error fetching orgs");

        const data = await response.json();
        const orgList: OrganizationDTO[] = data.data || [];
        setOrganizations(orgList);
      } catch (error) {
        console.error("Error fetching organizations:", error);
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
        activeOrg,
        setActiveOrgId,
        isLoading: isPending,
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