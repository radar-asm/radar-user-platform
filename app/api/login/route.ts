import { apiUrl } from "@/helpers/dictionary";
import {
  AuthErrorResponseSchema,
  LoginRequestSchema,
  LoginSessionResponseSchema,
  LoginUpstreamSuccessSchema,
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

export async function POST(request: Request) {
  const rawBody: unknown = await request.json().catch(() => null);
  const parsedBody = LoginRequestSchema.safeParse(rawBody);

  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "INVALID_LOGIN_PAYLOAD", message: "The login payload is invalid." },
      { status: 400 },
    );
  }

  try {
    const upstreamResponse = await fetch(`${apiUrl}/api/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsedBody.data),
      cache: "no-store",
    });

    const rawResponse: unknown = await upstreamResponse.json().catch(() => null);

    if (!upstreamResponse.ok) {
      return NextResponse.json(parseUpstreamError(rawResponse), {
        status: upstreamResponse.status,
      });
    }

    const parsedResponse = LoginUpstreamSuccessSchema.safeParse(rawResponse);

    if (!parsedResponse.success) {
      return NextResponse.json(
        {
          error: "INVALID_AUTH_RESPONSE",
          message: "The authentication service returned an invalid session response.",
        },
        { status: 502 },
      );
    }

    const claims = await verifySessionToken(parsedResponse.data.token);
    if (
      !claims ||
      claims.email !== parsedResponse.data.user.email ||
      claims.role !== parsedResponse.data.user.role ||
      claims.tenant_type !== parsedResponse.data.user.tenant_type
    ) {
      return NextResponse.json(
        {
          error: "INVALID_AUTH_TOKEN",
          message: "The authentication service returned an invalid session token.",
        },
        { status: 502 },
      );
    }

    const sessionResponse = LoginSessionResponseSchema.parse({
      user: parsedResponse.data.user,
    });
    const response = NextResponse.json(sessionResponse);

    response.cookies.set("auth_token", parsedResponse.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: parsedResponse.data.expiresIn ?? 60 * 60 * 2,
    });

    return response;
  } catch (error) {
    console.error("Error proxying login request:", error);
    return NextResponse.json(
      { error: "AUTH_SERVICE_UNAVAILABLE", message: "Unable to communicate with the authentication service." },
      { status: 502 },
    );
  }
}
