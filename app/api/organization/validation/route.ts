import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OrganizationValidationRequestSchema,
  OrganizationValidationResponseSchema,
} from "@/lib/organizations/contracts";
import {
  organizationProxyErrorResponse,
  readValidatedRequestBody,
} from "@/lib/organizations/proxy";

export async function POST(request: Request) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const parsedBody = await readValidatedRequestBody(
      request,
      OrganizationValidationRequestSchema,
      "INVALID_ORGANIZATION_VALIDATION_REQUEST",
    );
    if (!parsedBody.success) return parsedBody.response;

    const backendRes = await fetch(new URL("/api/org/validation", apiUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
      },
      body: JSON.stringify(parsedBody.data),
      cache: "no-store",
    });

    const data: unknown = await backendRes.json().catch(() => null);
    if (!backendRes.ok) {
      return organizationProxyErrorResponse(
        data,
        backendRes.status,
        "ORGANIZATION_VALIDATION_FAILED",
        "Organization ownership could not be verified.",
      );
    }

    const parsedResponse = OrganizationValidationResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error(
        "[ORGANIZATION API] Invalid organization validation response:",
        parsedResponse.error.issues,
      );
      return NextResponse.json(
        {
          error: "INVALID_UPSTREAM_RESPONSE",
          message:
            "The organization service returned an invalid validation response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error in organization validation proxy:", error);
    return NextResponse.json(
      {
        error: "ORGANIZATION_VALIDATION_PROXY_ERROR",
        message: "Unable to validate organization ownership.",
      },
      { status: 500 },
    );
  }
}
