import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  MemberRoleUpdateRequestSchema,
  MemberRoleUpdateResponseSchema,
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
    const parsedBody = MemberRoleUpdateRequestSchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "INVALID_MEMBER_ROLE_REQUEST", message: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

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
      const parsedError = OrganizationApiErrorResponseSchema.safeParse(data);
      const message = parsedError.success
        ? getOrganizationErrorMessage(parsedError.data, "The member role could not be updated.")
        : "The member role could not be updated.";

      return NextResponse.json(
        { error: "MEMBER_ROLE_UPDATE_FAILED", message },
        { status: backendRes.status },
      );
    }

    const parsedResponse = MemberRoleUpdateResponseSchema.safeParse(data);
    if (!parsedResponse.success) {
      console.error("[ORGANIZATION API] Invalid legacy member role update response:", parsedResponse.error.issues);
      return NextResponse.json(
        { error: "INVALID_UPSTREAM_RESPONSE", message: "The organization service returned an invalid role update response." },
        { status: 502 },
      );
    }

    return NextResponse.json(parsedResponse.data, { status: backendRes.status });
  } catch (error) {
    console.error("Error in legacy member role update proxy:", error);
    return NextResponse.json(
      { error: "MEMBER_ROLE_UPDATE_PROXY_ERROR", message: "Unable to update the member role." },
      { status: 500 },
    );
  }
}
