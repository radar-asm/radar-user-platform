
import type { HostAsset } from '@/components/(platform)/dashboard/utils';
// import { TENANT_TYPES } from '@/helpers/dictionary';
import type { ReactNode } from 'react';



export type TenantType = "company_internal" | "mssp_auditor";
export type GrantedRole = "internal_owner" | "external_auditor" | "viewer" | "banned";
export type PlanTier = "free" | "premium";
export type UserStatus = "active" | "unverified" | "suspended";
export type UserRole = "user" | "platform_admin" | "support";
export type BinaryFlag = 0 | 1;
export type INFRA_TYPE = 0 | 1 | 2;
export type AnalysisPhase = 2 | 3;
export type AnalysisState = "partial" | "complete" | "failed";
export type AnalysisConfidence = "low" | "medium" | "high";
export type VulnerabilitySeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";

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


export type MetricCard = {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: ReactNode;
  color: string;
};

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
export interface ScanSummary {
  globalRiskScore: "HIGH" | "SAFE";
  totalAssets: number;
  criticalHosts: number;
  totalVulnerabilities: number;
  verifiedServers: number;
}

export interface ActiveScanContext {
  scanId: number;
  organizationId: number;
  tenantId?: number;
  status: "running" | "completed" | "failed" | "cancelled";
  targetRoot: string;
  createdAt: ISODateString;
}

export interface CurrentActiveScanDTO {
  id: number;
  tenant_id: number;
  organization_id: number;
  status: "running";
  created_at: ISODateString;
  target_root: string;
  scanId: number;
  createdAt: ISODateString;
  totalHosts: number;
  hosts: HostAsset[];
  summary: ScanSummary | null;
  pagination: ScanPagination;
  filters: ScanFilterOptions;
}

export interface CurrentActiveScanResponseDTO {
  success: true;
  data: CurrentActiveScanDTO | null;
}

export interface UseAsyncScannerLogicReturn {
  loading: boolean;
  hosts: HostAsset[];
  summary: ScanSummary | null;
  liveHosts: HostAsset[];
  liveSummary: ScanSummary | null;
  activeScan: ActiveScanContext | null;
  livePagination?: ScanPagination | undefined;
  liveFilters?: ScanFilterOptions | undefined;
  handleStartScan: (target: string, isOsintMode: boolean) => Promise<{ success: boolean; requiresVerification?: boolean }>;
}
export interface ScanPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}
export interface ScanFilterOptions {
  httpStatus: number[];
  Ports: number[];
  ASN: string[];
  webTechStack: string[];
}
export interface MyOrganizationScan {
  organizationId: number;
  organizationName: string | null;
  targetRoot: string;
  scanId: number;
  createdAt: string;
}
export interface History {
  id: number;
  createdAt: ISODateString;
  added: number;
  mutated: number;
  removed: number;
}
export interface DeltaPageProps {
  history: History[];
  scanId?: undefined | string
}


export interface Technology {
  name: string;
  version: string | null;
}

export interface BypassAttempt {
  method: string;
  header: string | null;
  status: number;
  size: number;
  size_complete?: boolean;
  error?: string;
  timestamp: ISODateString;
}

export interface OpenPort {
  port: number;
  service: string | null;
  protocol: number;
  version: string | null;
  transport: number;
}

export type NetworkPort = OpenPort;

export interface WhatWebPluginDetails {
  version: string[] | null;
  string: string[] | null;
  module: string[] | null;
  os: string[] | null;
}

export interface SecurityHeaders {
  hsts: boolean | null;
  csp: boolean | null;
  xfo: boolean | null;
  nosniff: boolean | null;
}

export interface HttpIntel {
  protocol: number | null;
  status: number;
  security: SecurityHeaders;
  server: string | null;
  poweredBy: string | null;
  cookies: boolean | null;
  attempts: BypassAttempt[];
  headers?: Record<string, string>;
  error?: string | null;
}

export interface Fingerprint {
  server: string | null;
  version: string | null;
  product: string | null;
}

export interface Intelligence {
  country: string | null;
  query: string | null;
  hosting: boolean | null;
  proxy: boolean | null;
  reverse: string | null;
  asname: string | null;
  as: string | null;
  org: string | null;
  regionName: string | null;
  status: string | null;
  message: string | null;
  isProxy: boolean | null;
  isCloud: boolean | null;
}

export interface ASNInAnalyzedTarget {
  asn: string | null;
  country: string | null;
}

export interface ASNIntel extends ASNInAnalyzedTarget, Intelligence {
  asn_owner: string | null;
}

export interface ResolvedDomain {
  host: string;
  ip: string;
}

export interface WebMetadata {
  url: string;
  status_code: number;
  title: string | null;
  webserver: string | null;
  cdn: number | null;
}

export interface DnsPhase extends WebMetadata, ASNIntel, ResolvedDomain { }

export interface SearchSploitResult {
  Title: string;
  Path: string;
}

export interface SearchSploitOutput {
  Results: SearchSploitResult[];
}

export interface Classifier extends DnsPhase {
  priority: number;
  infra_type: INFRA_TYPE;
  action: number;
}

export interface WhoisIntel {
  registrar: string | null;
  creationDate: ISODateString | null;
  expirationDate: ISODateString | null;
  nameServers: string[];
  status?: string[];
  emails: string | null | string[];
  raw: string;
}

export interface AnalyzedTarget extends Classifier, ASNInAnalyzedTarget, WebMetadata, ResolvedDomain {
  scanId: number | bigint;
  id: number | bigint;
  asn_owner: string | null;
  http_intel: HttpIntel;
  http_stack: Technology[];
  open_ports: OpenPort[];
  vulnerabilities: VulnerabilityRecord[];
  infra_status: number | null;
  app_status: 0 | 1;
  analysis_phase?: AnalysisPhase;
  analysis_state?: AnalysisState;
  analysis_confidence?: AnalysisConfidence;
  evidence?: AnalysisEvidence;
  whois: WhoisIntel;
  whois_raw: string | null;
}

export type FrontendAnalyzedTarget = AnalyzedTarget;

export interface EventPhaseEnd {
  scanId: number | bigint;
  status: "completed";
  total_stages_executed: number;
  total_subdomains_found: number;
  analysis_phase?: AnalysisPhase;
  analysis_state?: AnalysisState;
  analysis_confidence?: AnalysisConfidence;
}

export interface EventSubdomainAnalysis extends AnalyzedTarget {
  total_stages_executed?: number;
}

export interface RadarWebhookRequest {
  event: string;
  status: "process" | "processing" | "success" | "completed" | "failed" | "partial";
  payload: EventPhaseEnd | EventSubdomainAnalysis;
}

export interface ReconSource {
  name: string;
  cmd: string;
  args: string[];
}

export interface InitialHosts {
  scanId: number;
  targetRoot: string;
  previousAssetsCount: number;
  hosts: HostAsset[];
  summary?: ScanSummary | null;
  pagination?: ScanPagination;
  filters?: ScanFilterOptions;
}
export interface TargetEvidence {
  dns: boolean;
  asn: boolean;
  http: boolean;
  whois: boolean;
  nmap: boolean;
  whatweb: boolean;
}

export interface TargetData {
  id: number;
  host: string;
  ip: string;
  title: string | null;
  statusCode: number | null;
  webserver: string | null;
  appStatus: number;
  priority: number;
  cdn: number;
  rootDomain: string;
  hsts: boolean;
  csp: boolean;
  xfo: boolean;
  nosniff: boolean;
  analysis_phase?: AnalysisPhase;
  analysis_state?: AnalysisState;
  analysis_confidence?: AnalysisConfidence;
  evidence?: AnalysisEvidence;
  vulnerabilities?: VulnerabilityRecord[];
}

export interface WhoisData {
  registrar?: string;
  createdDate?: string;
  expiresDate?: string;
  updatedDate?: string;
}

export interface InfraData {
  asn: string | null;
  asnOwner: string | null;
  org: string | null;
  country: string | null;
  asname: string | null;
  region: string | null;
  hosting: boolean;
  isCloud: boolean;
  isProxy: boolean;
  reverse: string | null;
  lastUpdated: ISODateString | null;
  scope: string | null;
}

export interface TechStackItem {
  name: string;
  version: string | null;
}

export interface RecentChange {
  changeType: ChangeType;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  createdAt: ISODateString;
}

export interface SharedAsset {
  host: string;
  relation: string;
  dataSource: string;
}

export interface HostDetailPayload {
  target: TargetData;
  ports: NetworkPort[];
  httpStack: TechStackItem[];
  infra: InfraData | null;
  whois: WhoisIntel | null;
  recentChanges: RecentChange[];
  sharedInfra: SharedAsset[];
  proximityNotice: string | null;
}
export interface User {
  email: string;
  role: UserRole;
  status: UserStatus;
  tenant_type: TenantType;
  tenant_id: number;
  planTier: PlanTier;
  /** Guest (demo) session: the API rejects every mutation. */
  readOnly?: boolean;
}

export interface TenantRow {
  id: number;
  name: string;
  plan_tier: PlanTier;
  stripe_customer_id: string | null;
  tenant_type: TenantType;
  created_at: ISODateString;
}

export interface UserSessionPayload {
  userId: number;
  email: string;
  userRole: UserRole;
  userStatus: UserStatus;
  tenantId: number;
  tenantName: string;
  tenantType: TenantType;
  planTier: PlanTier;
  associatedDomains: Array<{
    organization_id: number;
    organization_name: string;
    root_domain: string;
    verified: BinaryFlag;
    granted_role: GrantedRole;
  }>;
}

export interface UserRow {
  id: number;
  tenant_id: number;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  tenant_type: TenantType;
}

export interface OrganizationRow {
  id: number;
  name: string;
  rootDomain: string;
  verification_token: string | null;
  verified: BinaryFlag;
}

export interface InvitationRow {
  id: number;
  tenant_id: number;
  organization_id: number;
  email: string;
  token: string;
  role: Exclude<GrantedRole, "banned">;
  invited_by: number | null;
  status: InvitationStatus;
  accepted: BinaryFlag;
  accepted_by: number | null;
  expires_at: ISODateString | null;
  created_at: ISODateString;
}

export interface AuthContext {
  userId: number;
  tenantId: number;
  role: UserRole;
  planTier: PlanTier;
  userStatus: UserStatus;
  tenant_type: TenantType;
}

export type OrgAuthContext = AuthContext & {
  orgId: number;
  orgRole: GrantedRole;
  orgDomain: string;
};

export type RequireOrgRoleResult =
  | { errorResponse: Response; newContext?: never }
  | { newContext: OrgAuthContext; errorResponse?: never };
export interface DeltaDetailItem {
  host: string;
  changeType: ChangeType;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
  isCompanyInternal: boolean;
  isMssp: boolean;
}

export interface OrganizationDTO {
  organization_id: number;
  organization_name: string;
  root_domain: string;
  granted_role: GrantedRole;
  verified: BinaryFlag;
  last_scan_id?: number | null;
}

export interface GetOrganizationsResponse {
  data: OrganizationDTO[];
}

export interface OrganizationValidationRequest {
  domain: string;
  message: string;
}
export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED";

export interface MemberDTO {
  userId: number;
  email: string;
  grantedRole: GrantedRole;
  joinedAt: string;
  invitedByEmail: string | null;
}


export interface InvitationDTO {
  id: number;
  tenant_id: number;
  organization_id: number;
  email: string;
  role: Exclude<GrantedRole, "banned">;
  token: string;
  status: InvitationStatus;
  accepted: BinaryFlag;
  accepted_by: number | null;
  invited_by: number | null;
  created_at: string;
  expires_at: string | null;
}

export interface GetInvitationsResponse {
  invites: InvitationDTO[];
}

export interface OrganizationMembersTableProps {
  members: MemberDTO[];
}
export interface InviteMemberFormProps {
  onInviteSuccess?: () => void;
}

export interface SavedAnalyzedTarget {
  id: number;
  scanId: number;
  target: string;
  ip: string;
  priority: number;
  status: string;
  asn: string | null;
  country: string | null;
  asn_owner: string | null;
  protocol: number | null;
  status_code: number;
  title: string | null;
  webserver: string | null;
  cdn: number | null;
  http_intel: HttpIntel;
  http_stack_raw: string;
  open_ports_raw: string;
  vulnerabilities: VulnerabilityRecord[];
  infra_status: number | null;
  app_status: 0 | 1;
  whois: WhoisIntel;
  whois_raw: string | null;
  cookies: boolean | null;
  hsts: boolean | null;
  csp: boolean | null;
  xfo: boolean | null;
  nosniff: boolean | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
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
  geoDistribution: Array<{
    country: string;
    totalIps: number;
    proxyCount: number;
  }>;
  topExposedPorts: Array<{
    port: number;
    service: string;
    count: number;
  }>;
}