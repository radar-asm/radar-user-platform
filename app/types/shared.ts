import type { ReactNode } from "react";

export type TenantType = "company_internal" | "mssp_auditor";
export type GrantedRole =
  "internal_owner" | "external_auditor" | "viewer" | "banned";
export type PlanTier = "free" | "premium";
export type UserStatus = "active" | "unverified" | "suspended";
export type UserRole = "user" | "platform_admin" | "support";
export type BinaryFlag = 0 | 1;
export type INFRA_TYPE = 0 | 1 | 2;
export type AnalysisPhase = 2 | 3;
export type AnalysisState = "partial" | "complete" | "failed";
export type AnalysisConfidence = "low" | "medium" | "high";
export type VulnerabilitySeverity =
  "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";

/** Matches the backend VulnerabilityRecord persisted for an analyzed target. */
export interface VulnerabilityRecord {
  cve_id: string;
  severity: VulnerabilitySeverity;
  score: number | null;
  description: string;
}

export interface AnalysisEvidence {
  dns: boolean;
  asn: boolean;
  http: boolean;
  whois: boolean;
  nmap: boolean;
  whatweb: boolean;
}

export type ISODateString = string;

export enum ChangeType {
  ADDED = 1,
  REMOVED = 2,
  MUTATION = 3,
}

export interface MetricCard {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: ReactNode;
  color: string;
}

export interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface OrgValidationModalProps {
  open: boolean;
  domain: string;
  message: string;
  onOpenChange: (open: boolean) => void;
  onValidated: () => void;
}

export interface LandingStatsDTO {
  globalMetrics: {
    totalScansExecuted: number;
    totalDomainsAnalyzed: number;
    totalIpsMapped: number;
  };
  securityPosture: {
    missingSecurityHeadersPercentage: number;
    exposedDatabasesPercentage: number;
    unencryptedServicesPercentage: number;
    proxyOrCloudHostedPercentage: number;
  };
  geoDistribution: {
    country: string;
    totalIps: number;
    proxyCount: number;
  }[];
  topExposedPorts: {
    port: number;
    service: string;
    count: number;
  }[];
}
