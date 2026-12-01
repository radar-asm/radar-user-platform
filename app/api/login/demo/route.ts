import { apiUrl } from "@/helpers/dictionary";
import {
  AuthErrorResponseSchema,
  GuestSessionResponseSchema,
  GuestSessionUpstreamSchema,
} from "@/lib/auth/contracts";
import { verifySessionToken } from "@/lib/auth/session";
import { NextResponse } from "next/server";

function parseUpstreamError(value: unknown): unknown {
  const parsed = AuthErrorResponseSchema.safeParse(value);

  return parsed.success
    ? parsed.data
    : {
        error: "AUTH_UPSTREAM_ERROR",
        message: "The authentication service returned an invalid error response.",
      };
}

/**
 * Starts a read-only guest session on the public demo organization.
 * No credentials exist for this flow: the API issues the session itself.
 */
export async function POST(request: Request) {
  // Forward the visitor's address so the API rate-limits per visitor, not per frontend server.
  const forwardedFor = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip");

  try {
    const upstreamResponse = await fetch(`${apiUrl}/api/auth/guest`, {
      method: "POST",
      headers: forwardedFor ? { "X-Forwarded-For": forwardedFor } : {},
      cache: "no-store",
    });

    const rawResponse: unknown = await upstreamResponse.json().catch(() => null);

    if (!upstreamResponse.ok) {
      const response = NextResponse.json(parseUpstreamError(rawResponse), {
        status: upstreamResponse.status,
      });
      const retryAfter = upstreamResponse.headers.get("Retry-After");
      if (retryAfter) response.headers.set("Retry-After", retryAfter);
      return response;
    }

    const parsedResponse = GuestSessionUpstreamSchema.safeParse(rawResponse);
    if (!parsedResponse.success) {
      return NextResponse.json(
        {
          error: "INVALID_AUTH_RESPONSE",
          message: "The authentication service returned an invalid guest session.",
        },
        { status: 502 },
      );
    }

    // Only ever store a token that is itself a read-only guest session.
    const claims = await verifySessionToken(parsedResponse.data.token);
    if (
      !claims ||
      claims.sessionKind !== "guest" ||
      claims.readOnly !== true ||
      claims.email !== parsedResponse.data.user.email
    ) {
      return NextResponse.json(
        {
          error: "INVALID_AUTH_TOKEN",
          message: "The authentication service returned an invalid guest session token.",
        },
        { status: 502 },
      );
    }

    const response = NextResponse.json(
      GuestSessionResponseSchema.parse({
        user: parsedResponse.data.user,
        organizationId: parsedResponse.data.organizationId,
      }),
      { headers: { "Cache-Control": "no-store" } },
    );

    response.cookies.set("auth_token", parsedResponse.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: parsedResponse.data.expiresIn,
    });

    return response;
  } catch (error) {
    console.error("Error requesting guest session:", error);
    return NextResponse.json(
      {
        error: "AUTH_SERVICE_UNAVAILABLE",
        message: "Unable to communicate with the authentication service.",
      },
      { status: 502 },
    );
  }
}
