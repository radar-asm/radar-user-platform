import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OrganizationApiErrorResponseSchema,
  OrganizationDomainSchema,
  OrganizationTokenResponseSchema,
  getOrganizationErrorMessage,
} from "@/lib/organizations/contracts";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawDomain = searchParams.get("org");
    const parsedDomain = OrganizationDomainSchema.safeParse(rawDomain);

    if (!parsedDomain.success) {
      return NextResponse.json(
        { error: "INVALID_ORGANIZATION_DOMAIN", message: "A valid organization domain is required." },
        { status: 400 },
      );
    }

    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const targetUrl = new URL("/api/org/token", apiUrl);
    targetUrl.searchParams.set("domain", parsedDomain.data);

    const backendResponse = await fetch(targetUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
      },
      cache: "no-store",
    });

    const data: unknown = await backendResponse.json().catch(() => null);
    if (!backendResponse.ok) {
      const parsedError = OrganizationApiErrorResponseSchema.safeParse(data);
      const message = parsedError.success
        ? getOrganizationErrorMessage(parsedError.data, "Unable to retrieve the organization validation token.")
        : "Unable to retrieve the organization validation token.";

      return NextResponse.json(
        { error: "ORGANIZATION_TOKEN_REQUEST_FAILED", message },
        { status: backendResponse.status },
      );
    }

    const parsedResponse = OrganizationTokenResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error("[ORGANIZATION API] Invalid organization token response:", parsedResponse.error.issues);
      return NextResponse.json(
        { error: "INVALID_UPSTREAM_RESPONSE", message: "The organization service returned an invalid token response." },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, { status: backendResponse.status });
  } catch (error) {
    console.error("Error in organization token proxy:", error);
    return NextResponse.json(
      { error: "ORGANIZATION_TOKEN_PROXY_ERROR", message: "Unable to retrieve the organization validation token." },
      { status: 500 },
    );
  }
}
