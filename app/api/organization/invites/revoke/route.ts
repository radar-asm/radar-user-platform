import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OrganizationApiErrorResponseSchema,
  RevokeInvitationRequestSchema,
  RevokeInvitationResponseSchema,
  getOrganizationErrorMessage,
} from "@/lib/organizations/contracts";

export async function POST(request: Request) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsedBody = RevokeInvitationRequestSchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "INVALID_INVITATION_REVOCATION_REQUEST", message: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const targetUrl = new URL("/api/org/invite/revoke", apiUrl);
    targetUrl.searchParams.set("orgId", String(parsedBody.data.orgId));

    const backendRes = await fetch(targetUrl, {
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
      const parsedError = OrganizationApiErrorResponseSchema.safeParse(data);
      const message = parsedError.success
        ? getOrganizationErrorMessage(parsedError.data, "The invitation could not be revoked.")
        : "The invitation could not be revoked.";

      return NextResponse.json(
        { error: "INVITATION_REVOCATION_FAILED", message },
        { status: backendRes.status },
      );
    }

    const parsedResponse = RevokeInvitationResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error("[ORGANIZATION API] Invalid invitation revocation response:", parsedResponse.error.issues);
      return NextResponse.json(
        { error: "INVALID_UPSTREAM_RESPONSE", message: "The organization service returned an invalid revocation response." },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, { status: backendRes.status });
  } catch (error) {
    console.error("Error in invitation revocation proxy:", error);
    return NextResponse.json(
      { error: "INVITATION_REVOCATION_PROXY_ERROR", message: "Unable to revoke the invitation." },
      { status: 500 },
    );
  }
}
