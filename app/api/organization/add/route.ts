import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  InviteMemberRequestSchema,
  InviteMemberResponseSchema,
  OrganizationApiErrorResponseSchema,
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
    const parsedBody = InviteMemberRequestSchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "INVALID_INVITATION_REQUEST", message: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const targetUrl = new URL("/api/org/invite", apiUrl);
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
        ? getOrganizationErrorMessage(parsedError.data, "Invitation could not be sent.")
        : "Invitation could not be sent.";

      return NextResponse.json(
        { error: "INVITATION_REQUEST_FAILED", message },
        { status: backendRes.status },
      );
    }

    const parsedResponse = InviteMemberResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error("[ORGANIZATION API] Invalid invitation response:", parsedResponse.error.issues);
      return NextResponse.json(
        { error: "INVALID_UPSTREAM_RESPONSE", message: "The invitation service returned an invalid response." },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, { status: backendRes.status });
  } catch (error) {
    console.error("Error in organization invitation proxy:", error);
    return NextResponse.json(
      { error: "INVITATION_PROXY_ERROR", message: "Unable to process the invitation." },
      { status: 500 },
    );
  }
}
