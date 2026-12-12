import type {
  BinaryFlag,
  ChangeType,
  GrantedRole,
  ISODateString,
  PlanTier,
  TenantType,
  UserRole,
  UserStatus,
} from "./shared";

export interface User {
  email: string;
  role: UserRole;
  status: UserStatus;
  tenant_type: TenantType;
  tenant_id: number;
  planTier: PlanTier;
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
  associatedDomains: {
    organization_id: number;
    organization_name: string;
    root_domain: string;
    verified: BinaryFlag;
    granted_role: GrantedRole;
  }[];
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

/* export interface InvitationDTO { */
  /* id: number; */
  /* tenant_id: number; */
  /* organization_id: number; */
  /* email: string; */
  /* role: Exclude<GrantedRole, "banned">; */
  /* token: string; */
  /* status: InvitationStatus; */
  /* accepted: BinaryFlag; */
  /* accepted_by: number | null; */
  /* invited_by: number | null; */
  /* created_at: string; */
  /* expires_at: string | null; */
/* } */

/* export interface GetInvitationsResponse { */
  /* invites: InvitationDTO[]; */
/* } */

export interface OrganizationMembersTableProps {
  members: MemberDTO[];
}

export interface InviteMemberFormProps {
  onInviteSuccess?: () => void;
}
