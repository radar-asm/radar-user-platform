import {
  LoginSessionResponseSchema,
  type LoginUpstreamSuccess,
} from "@/lib/auth/contracts";
import { verifySessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { NextResponse } from "next/server";

export async function createLoginSessionResponse(
  upstream: LoginUpstreamSuccess,
): Promise<NextResponse> {
  const claims = await verifySessionToken(upstream.token);
  if (
    claims?.email !== upstream.user.email ||
    claims.role !== upstream.user.role ||
    claims.tenant_type !== upstream.user.tenant_type
  ) {
    return NextResponse.json(
      {
        error: "INVALID_AUTH_TOKEN",
        message:
          "The authentication service returned an invalid session token.",
      },
      { status: 502 },
    );
  }

  const sessionResponse = LoginSessionResponseSchema.parse({
    user: upstream.user,
  });
  const response = NextResponse.json(sessionResponse);

  response.cookies.set("auth_token", upstream.token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: upstream.expiresIn,
  });

  return response;
}
