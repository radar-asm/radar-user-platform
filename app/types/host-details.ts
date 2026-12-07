import type { NetworkPort, WhoisIntel } from "./scanner";
import type {
  AnalysisConfidence,
  AnalysisEvidence,
  AnalysisPhase,
  AnalysisState,
  ChangeType,
  ISODateString,
  VulnerabilityRecord,
} from "./shared";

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
  hosting: boolean | null;
  isCloud: boolean | null;
  isProxy: boolean | null;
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
  fieldChanged: string | null;
  oldValue: string | null;
  newValue: string | null;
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
