import { z } from "zod";

export const GrantedRoleSchema = z.enum([
  "internal_owner",
  "external_auditor",
  "viewer",
  "banned",
]);

export const InvitationRoleSchema = z.enum([
  "internal_owner",
  "external_auditor",
  "viewer",
]);

export const InvitableRoleSchema = z.enum(["external_auditor", "viewer"]);

export const OrganizationIdSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

export const OrganizationIdParamSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Organization ID must be a positive integer")
  .transform(Number)
  .pipe(OrganizationIdSchema);

export const InvitationTokenSchema = z.string().min(10).max(512);

export const OrganizationDTOSchema = z.object({
  organization_id: OrganizationIdSchema,
  organization_name: z.string().min(1),
  root_domain: z.string().min(1).max(253),
  verified: z.union([z.literal(0), z.literal(1)]),
  granted_role: GrantedRoleSchema,
  last_scan_id: OrganizationIdSchema.nullable(),
});

export const OrganizationListResponseSchema = z.object({
  data: z.array(OrganizationDTOSchema),
});

export const MyOrganizationScanSchema = z.object({
  organizationId: OrganizationIdSchema,
  organizationName: z.string().nullable(),
  targetRoot: z.string().trim().min(1).max(253),
  scanId: OrganizationIdSchema,
  createdAt: z.string().min(1),
});

export const MyOrganizationScansResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      data: z.array(MyOrganizationScanSchema),
    }),
    z.array(MyOrganizationScanSchema),
  ])
  .transform((value) => (Array.isArray(value) ? value : value.data));

export function parseMyOrganizationScans(value: unknown) {
  const parsed = MyOrganizationScansResponseSchema.safeParse(value);
  if (!parsed.success) {
    console.error(
      "[ORGANIZATIONS] Invalid auditor scans response:",
      parsed.error.issues,
    );
    return [];
  }

  return parsed.data;
}

export const MemberDTOSchema = z.object({
  userId: OrganizationIdSchema,
  email: z.email(),
  grantedRole: GrantedRoleSchema,
  joinedAt: z.string().min(1),
  invitedByEmail: z.email().nullable(),
});

export const MembersResponseSchema = z.object({
  members: z.array(MemberDTOSchema),
});

export const InvitationDTOSchema = z.object({
  id: OrganizationIdSchema,
  tenant_id: OrganizationIdSchema,
  organization_id: OrganizationIdSchema,
  email: z.email(),
  role: InvitationRoleSchema,
  token: InvitationTokenSchema,
  status: z.enum(["PENDING", "ACCEPTED", "EXPIRED"]),
  accepted: z.union([z.literal(0), z.literal(1)]),
  accepted_by: OrganizationIdSchema.nullable(),
  invited_by: OrganizationIdSchema.nullable(),
  created_at: z.string().min(1),
  expires_at: z.string().min(1).nullable(),
});

export const InvitationsResponseSchema = z.object({
  invites: z.array(InvitationDTOSchema),
});

export const InviteMemberRequestSchema = z
  .object({
    orgId: OrganizationIdSchema,
    email: z.email().trim().max(254),
    role: InvitableRoleSchema,
  })
  .strict();

export const InviteMemberResponseSchema = z.object({
  message: z.string().min(1),
  data: z.object({
    id: OrganizationIdSchema,
    token: InvitationTokenSchema,
  }),
});

export const MemberRoleUpdateRequestSchema = z
  .object({
    orgId: OrganizationIdSchema,
    targetUserId: OrganizationIdSchema,
    newRole: GrantedRoleSchema,
  })
  .strict();

export const MemberRoleUpdateResponseSchema = z.object({
  body: z.literal(true),
});

export const RevokeInvitationRequestSchema = z
  .object({
    orgId: OrganizationIdSchema,
    targetUserId: OrganizationIdSchema,
    token: InvitationTokenSchema,
  })
  .strict();

export const RevokeInvitationResponseSchema = z.object({
  message: z.string().min(1),
});

export const InvitationAcceptQuerySchema = z
  .object({
    token: InvitationTokenSchema,
  })
  .strict();

export const InvitationAcceptResponseSchema = z.object({
  message: z.string().min(1),
  data: z.boolean(),
});

export const OrganizationValidationRequestSchema = z
  .object({
    domain: z.string().trim().min(1).max(2048),
    method: z.enum(["dns", "http"]).optional(),
  })
  .strict();

export const OrganizationValidationResponseSchema = z.object({
  message: z.string().min(1),
  domain: z.string().min(1).max(253),
});

const OrganizationErrorMessageSchema = z.union([
  z.string(),
  z.record(z.string(), z.unknown()),
]);

export const OrganizationApiErrorResponseSchema = z
  .object({
    error: z.string().optional(),
    message: OrganizationErrorMessageSchema.optional(),
  })
  .loose();

export const OrganizationDomainSchema = z.string().trim().min(1).max(253);

export const OrganizationTokenResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: OrganizationIdSchema,
    name: z.string().min(1),
    rootDomain: OrganizationDomainSchema,
    verification_token: InvitationTokenSchema.nullable(),
    verified: z.union([z.literal(0), z.literal(1)]),
  }),
});

export type GrantedRole = z.infer<typeof GrantedRoleSchema>;
export type InvitationRole = z.infer<typeof InvitationRoleSchema>;
export type InvitableRole = z.infer<typeof InvitableRoleSchema>;
export type OrganizationDTO = z.infer<typeof OrganizationDTOSchema>;
export type MemberDTO = z.infer<typeof MemberDTOSchema>;
export type InvitationDTO = z.infer<typeof InvitationDTOSchema>;

export function getOrganizationErrorMessage(
  value: unknown,
  fallback: string,
): string {
  const parsed = OrganizationApiErrorResponseSchema.safeParse(value);
  if (!parsed.success) return fallback;

  if (typeof parsed.data.message === "string") return parsed.data.message;
  return parsed.data.error ?? fallback;
}
