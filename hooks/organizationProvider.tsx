// context/OrganizationContext.tsx
"use client"
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
export type GrantedRole = "internal_owner" | "company_internal" | "mssp_auditor" | string;
export interface OrganizationDTO {
  organization_id: number;
  organization_name: string;
  root_domain: string;
  granted_role: GrantedRole;
  last_scan_id: number | null;
  verified: number; // 0 (false) o 1 (true) desde SQLite/MySQL
}

export interface GetOrganizationsResponse {
  data: OrganizationDTO[];
}

interface OrganizationContextValue {
  organizations: OrganizationDTO[];
  activeOrg: OrganizationDTO | null;
  setActiveOrgId: React.Dispatch<React.SetStateAction<number | null>>;
  isLoading: boolean;
  refreshOrganizations: () => Promise<void>;
}

const OrganizationContext = createContext<OrganizationContextValue | undefined>(undefined);

export function OrganizationProvider({ children }: { children: React.ReactNode }) {
  const [organizations, setOrganizations] = useState<OrganizationDTO[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchMyOrganizations = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/organization", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error("Error fetching orgs");

      const data = await response.json();
      const orgList: OrganizationDTO[] = data.data || [];
      setOrganizations(orgList);

      // Si no hay organización seleccionada, toma la primera por defecto
      if (orgList.length > 0) {
        setActiveOrgId((currentOrgId) => currentOrgId ?? orgList[0].organization_id);
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyOrganizations();
  }, [fetchMyOrganizations]);

  const activeOrg = organizations.find((org) => org.organization_id === activeOrgId) || null;

  return (
    <OrganizationContext.Provider
      value={{
        organizations,
        activeOrg,
        setActiveOrgId,
        isLoading,
        refreshOrganizations: fetchMyOrganizations,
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