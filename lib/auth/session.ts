import { jwtVerify } from "jose";
import type { User } from "@/app/types";
import { SessionClaimsSchema, type SessionClaims } from "@/lib/auth/contracts";

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  const configuredSecret = process.env.JWT_SECRET;

  if (!configuredSecret || configuredSecret.trim().length === 0) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(configuredSecret),
      { algorithms: ["HS256"] },
    );
    const parsedClaims = SessionClaimsSchema.safeParse(payload);

    return parsedClaims.success ? parsedClaims.data : null;
  } catch {
    return null;
  }
}

export function toSessionUser(claims: SessionClaims): User {
  return {
    email: claims.email,
    role: claims.role,
    status: claims.userStatus,
    tenant_type: claims.tenant_type,
    tenant_id: claims.tenantId,
    planTier: claims.planTier,
    readOnly: claims.readOnly === true,
  };
}
