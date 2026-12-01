import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  MemberRoleUpdateRequestSchema,
  MemberRoleUpdateResponseSchema,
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
      MemberRoleUpdateRequestSchema,
      "INVALID_MEMBER_ROLE_REQUEST",
    );
    if (!parsedBody.success) return parsedBody.response;

    const backendRes = await fetch(new URL("/api/org/member/update", apiUrl), {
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
        "MEMBER_ROLE_UPDATE_FAILED",
        "The member role could not be updated.",
      );
    }

    const parsedResponse = MemberRoleUpdateResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error(
        "[ORGANIZATION API] Invalid legacy member role update response:",
        parsedResponse.error.issues,
      );
      return NextResponse.json(
        {
          error: "INVALID_UPSTREAM_RESPONSE",
          message:
            "The organization service returned an invalid role update response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error in legacy member role update proxy:", error);
    return NextResponse.json(
      {
        error: "MEMBER_ROLE_UPDATE_PROXY_ERROR",
        message: "Unable to update the member role.",
      },
      { status: 500 },
    );
  }
}
