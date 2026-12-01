import { env } from "@/lib/env";

export const apiUrl = env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const TENANT_TYPES = {
  COMPANY_INTERNAL: "company_internal",
  MSSP_AUDITOR: "mssp_auditor",
} as const;

export const USER_ROLES = {
  INTERNAL_OWNER: "internal_owner",
  EXTERNAL_AUDITOR: "external_auditor",
  VIEWER: "viewer",
  BANNED: "banned",
  USER: "user",
  PLATFORM_ADMIN: "platform_admin",
  SUPPORT: "support",
} as const;


export const USER_STATUS = {
  ACTIVE: "active",
  UNVERIFIED: "unverified",
  SUSPENDED: "suspended",
} as const;

export const SUBSCRIPTION_TIERS = {
  FREE: "free",
  PREMIUM: "premium",
} as const;