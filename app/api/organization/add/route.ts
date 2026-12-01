import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  InviteMemberRequestSchema,
  InviteMemberResponseSchema,
} from "@/lib/organizations/contracts";
import {
  organizationApiUrl,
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
      InviteMemberRequestSchema,
      "INVALID_INVITATION_REQUEST",
    );
    if (!parsedBody.success) return parsedBody.response;

    const backendRes = await fetch(
      organizationApiUrl(
        "/api/org/invite",
        "orgId",
        String(parsedBody.data.orgId),
      ),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Cookie: `auth_token=${token}`,
        },
        body: JSON.stringify(parsedBody.data),
        cache: "no-store",
      },
    );

    const data: unknown = await backendRes.json().catch(() => null);
    if (!backendRes.ok) {
      return organizationProxyErrorResponse(
        data,
        backendRes.status,
        "INVITATION_REQUEST_FAILED",
        "Invitation could not be sent.",
      );
    }

    const parsedResponse = InviteMemberResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error(
        "[ORGANIZATION API] Invalid invitation response:",
        parsedResponse.error.issues,
      );
      return NextResponse.json(
        {
          error: "INVALID_UPSTREAM_RESPONSE",
          message: "The invitation service returned an invalid response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error in organization invitation proxy:", error);
    return NextResponse.json(
      {
        error: "INVITATION_PROXY_ERROR",
        message: "Unable to process the invitation.",
      },
      { status: 500 },
    );
  }
}
