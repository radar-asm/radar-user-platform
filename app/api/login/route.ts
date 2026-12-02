import { apiUrl } from "@/helpers/dictionary";
import {
  AuthErrorResponseSchema,
  LoginRequestSchema,
  LoginUpstreamSuccessSchema,
} from "@/lib/auth/contracts";
import { createLoginSessionResponse } from "@/lib/auth/login-response";
import { NextResponse } from "next/server";

function parseUpstreamError(value: unknown): unknown {
  const parsed = AuthErrorResponseSchema.safeParse(value);

  return parsed.success
    ? parsed.data
    : {
        error: "AUTH_UPSTREAM_ERROR",
        message:
          "The authentication service returned an invalid error response.",
      };
}

export async function POST(request: Request) {
  const rawBody: unknown = await request.json().catch(() => null);
  const parsedBody = LoginRequestSchema.safeParse(rawBody);

  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "INVALID_LOGIN_PAYLOAD",
        message: "The login payload is invalid.",
      },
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

    const rawResponse: unknown = await upstreamResponse
      .json()
      .catch(() => null);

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
          message:
            "The authentication service returned an invalid session response.",
        },
        { status: 502 },
      );
    }

    return await createLoginSessionResponse(parsedResponse.data);
  } catch (error) {
    console.error("Error proxying login request:", error);
    return NextResponse.json(
      {
        error: "AUTH_SERVICE_UNAVAILABLE",
        message: "Unable to communicate with the authentication service.",
      },
      { status: 502 },
    );
  }
}
