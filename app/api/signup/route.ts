import { apiUrl } from "@/helpers/dictionary";
import {
  AuthErrorResponseSchema,
  SignupRequestSchema,
  SignupSuccessResponseSchema,
} from "@/lib/auth/contracts";
import { NextResponse } from "next/server";

function parseUpstreamError(value: unknown): unknown {
  const parsed = AuthErrorResponseSchema.safeParse(value);

  return parsed.success
    ? parsed.data
    : {
        error: "SIGNUP_UPSTREAM_ERROR",
        message: "The registration service returned an invalid error response.",
      };
}

export async function POST(request: Request) {
  const rawBody: unknown = await request.json().catch(() => null);
  const parsedBody = SignupRequestSchema.safeParse(rawBody);

  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "INVALID_SIGNUP_PAYLOAD",
        message: "The signup payload is invalid.",
      },
      { status: 400 },
    );
  }

  try {
    const upstreamResponse = await fetch(`${apiUrl}/api/user/signup`, {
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

    const parsedResponse = SignupSuccessResponseSchema.safeParse(rawResponse);

    if (!parsedResponse.success) {
      return NextResponse.json(
        {
          error: "INVALID_SIGNUP_RESPONSE",
          message: "The registration service returned an invalid response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, {
      status: upstreamResponse.status,
    });
  } catch (error) {
    console.error("Error proxying signup request:", error);
    return NextResponse.json(
      {
        error: "SIGNUP_SERVICE_UNAVAILABLE",
        message: "Unable to communicate with the registration service.",
      },
      { status: 502 },
    );
  }
}
