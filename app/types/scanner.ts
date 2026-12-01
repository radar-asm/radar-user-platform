import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import type {
  AnalysisConfidence,
  AnalysisEvidence,
  AnalysisPhase,
  AnalysisState,
  INFRA_TYPE,
  ISODateString,
  VulnerabilityRecord,
} from "./shared";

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
  handleStartScan: (
    target: string,
    isOsintMode: boolean,
  ) => Promise<{ success: boolean; requiresVerification?: boolean }>;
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
  scanId?: undefined | string;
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

export interface DnsPhase extends WebMetadata, ASNIntel, ResolvedDomain {}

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

export interface AnalyzedTarget
  extends Classifier, ASNInAnalyzedTarget, WebMetadata, ResolvedDomain {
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
  status:
    "process" | "processing" | "success" | "completed" | "failed" | "partial";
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
