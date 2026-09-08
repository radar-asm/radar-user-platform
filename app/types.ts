import { HostAsset } from '@/components/dashboard/utils';

export type MetricCard = {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: any;
  color: string;
};

export interface Organizations {
  data: [
    {
      organization_id: number
      organization_name: string,
      root_domain: string,
      verified: number,
      granted_role: string
      last_scan_id: number
    }
  ]
}
export interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}
export interface MiddleDashboardPanelProps {
  onStartScan: (target: string) => Promise<{ success: boolean; requiresVerification?: boolean }>;
  loading: boolean;
}
export interface OrgValidationModalProps {
  open: boolean;
  domain: string;
  message: string;
  onOpenChange: (open: boolean) => void;
  onValidated: () => void;
}
export interface UseAsyncScannerLogicReturn {
  loading: boolean;
  hosts: HostAsset[];
  handleStartScan: (target: string) => Promise<{ success: boolean; requiresVerification?: boolean }>;
}
export interface History {
  id: number,
  createdAt: string,
  added: number,
  mutated: number,
  removed: number
}
export interface DeltaPageProps {
  history: History[]; // <--- Un array de hitos
}


export interface NetworkPort {
  port: number;
  service: string;
  version: string | null;
  protocol: string | number;
  transport: string | number;
}
export interface InitialHosts {
  scanId: number;
  targetRoot: string;
  previousAssetsCount: number;
  hosts: HostAsset[];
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
  hsts: number;
  csp: number;
  xfo: number;
  nosniff: number;
}

export interface TechStackItem {
  name: string;
  version: string | null;
}

export interface NetworkInfra {
  asn: string | null;
  asnOwner: string | null;
  org: string | null;
  country: string | null;
  asname: string | null;
  region: string | null;
  isCloud: number;
  isProxy: number;
  reverse: string | null;
  lastUpdated: string | null;
}

export interface RecentChange {
  changeType: number;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

export interface SharedAsset {
  host: string;
}

// Estructura raíz que devuelve tu endpoint
export interface HostDetailPayload {
  target: TargetData;
  ports: NetworkPort[];
  httpStack: TechStackItem[];
  infra: NetworkInfra | null;
  whois: any | null;
  recentChanges: RecentChange[];
  sharedInfra: SharedAsset[];
}
export interface User {
  email: string;
  role: string;
  tenant_type: string;
  tenant_id?: number | null;
  planTier?: string;
}
export interface DeltaDetailItem {
  host: string;
  changeType: number;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
  isCompanyInternal: boolean;
  isMssp: boolean;
}


export interface InitialData {
  id: number;
  url: string;
  ipAddress: string;
  status: "Clean" | "Vulnerable" | "Scanning";
  ports: string;
  vulnerabilities: number;
}

export type GrantedRole = "internal_owner" | "external_auditor" | "viewer" | string;

export interface MemberDTO {
  userId: number;
  email: string;
  grantedRole: GrantedRole;
  joinedAt: string;
  invitedByEmail: string | null;
}

export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED" | string;


export interface InvitationDTO {
  id: number;
  tenant_id: number;
  organization_id: number;
  email: string;
  role: GrantedRole;
  token: string;
  status: InvitationStatus;
  accepted: number;
  accepted_by: number | null;
  invited_by: number;
  created_at: string;
  expires_at: string;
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