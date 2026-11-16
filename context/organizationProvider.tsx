"use client"
import { OrganizationDTO, OrganizationValidationRequest } from '@/app/types';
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
  const [activeOrgId, setActiveOrgIdState] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const [validationRequest, setValidationRequest] = useState<OrganizationValidationRequest | null>(null);
  const { user } = useAuth();

  // Función para cambiar de organización y sincronizar localStorage
  const setActiveOrgId = useCallback((orgId: number | null) => {
    setActiveOrgIdState(orgId);
    if (typeof window !== "undefined") {
      if (orgId !== null) {
        localStorage.setItem("activeOrgId", orgId.toString());
      } else {
        localStorage.removeItem("activeOrgId");
      }
    }
  }, []);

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

        if (orgList.length > 0 && orgList && orgList[0]) {
          // Recalcular la org activa basada en localStorage o fallback al primer elemento
          const savedOrgId = typeof window !== "undefined" ? localStorage.getItem("activeOrgId") : null;
          const parsedSavedId = savedOrgId ? Number(savedOrgId) : null;
          const exists = orgList.some((org) => org.organization_id === parsedSavedId);

          if (parsedSavedId && exists) {
            setActiveOrgIdState(parsedSavedId);
          } else {
            // aca esta la logica de manejo de estado global de la organizacion activa
            setActiveOrgIdState(orgList[0].organization_id);
            localStorage.setItem("activeOrgId", orgList[0].organization_id.toString());
          }
        } else {
          setActiveOrgIdState(null);
        }
      } catch (error) {
        console.error("Error fetching organizations:", error);
      }
    })
  }, []);

  useEffect(() => {
    if (user && user.email) {
      fetchMyOrganizations();
    } return
  }, [fetchMyOrganizations, user]);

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