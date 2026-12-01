import { z } from "zod";
import { AuthformSchema, formSchema } from "@/lib/utils";

const UserRoleSchema = z.enum(["user", "platform_admin", "support"]);
const TenantTypeSchema = z.enum(["company_internal", "mssp_auditor"]);
const UserStatusSchema = z.enum(["active", "unverified", "suspended"]);
const PlanTierSchema = z.enum(["free", "premium"]);

export const LoginRequestSchema = formSchema;
export const SignupRequestSchema = AuthformSchema;

export const LoginResponseUserSchema = z.object({
  email: z.string().email(),
  role: UserRoleSchema,
  tenant_type: TenantTypeSchema,
});

export const LoginUpstreamSuccessSchema = z.object({
  status: z.literal("success"),
  message: z.string().min(1),
  token: z.string().min(1),
  tokenType: z.literal("Bearer"),
  expiresIn: z.number().int().positive(),
  user: LoginResponseUserSchema,
}).passthrough();

export const LoginSessionResponseSchema = z.object({
  user: LoginResponseUserSchema,
});

// POST /api/auth/guest (API) — read-only demo session, issued without credentials.
export const GuestSessionUpstreamSchema = LoginUpstreamSuccessSchema.extend({
  sessionKind: z.literal("guest"),
  readOnly: z.literal(true),
  organizationId: z.number().int().positive(),
});

export const GuestSessionResponseSchema = LoginSessionResponseSchema.extend({
  organizationId: z.number().int().positive(),
});

export const SignupSuccessResponseSchema = z.object({
  status: z.literal("success"),
  message: z.string(),
  data: z.object({
    tenantId: z.number().int().positive(),
    orgId: z.number().int().positive().nullable(),
  }),
}).passthrough();

export const AuthErrorResponseSchema = z.object({
  error: z.string().optional(),
  message: z.string().optional(),
}).passthrough();

export const SessionClaimsSchema = z.object({
  userId: z.number().int().positive(),
  tenantId: z.number().int().positive(),
  email: z.string().email(),
  role: UserRoleSchema,
  tenant_type: TenantTypeSchema,
  planTier: PlanTierSchema,
  userStatus: UserStatusSchema,
  purpose: z.literal("session"),
  iat: z.number().int().positive(),
  exp: z.number().int().positive(),
  organizationDomain: z.string().optional(),
  organization_domain: z.string().optional(),
  organization: z.object({ domain: z.string() }).optional(),
  sessionKind: z.literal("guest").optional(),
  readOnly: z.boolean().optional(),
}).passthrough();

export type LoginSessionResponse = z.infer<typeof LoginSessionResponseSchema>;
export type SessionClaims = z.infer<typeof SessionClaimsSchema>;
