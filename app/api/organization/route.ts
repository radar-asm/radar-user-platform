import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OrganizationApiErrorResponseSchema,
  OrganizationListResponseSchema,
  getOrganizationErrorMessage,
} from "@/lib/organizations/contracts";

export async function GET() {
  try {
    const token = (await cookies()).get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const backendRes = await fetch(`${apiUrl}/api/my-organizations`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data: unknown = await backendRes.json().catch(() => null);

    if (!backendRes.ok) {
      const parsedError = OrganizationApiErrorResponseSchema.safeParse(data);
      const message = parsedError.success
        ? getOrganizationErrorMessage(
            parsedError.data,
            "Unable to load organizations.",
          )
        : "Unable to load organizations.";

      return NextResponse.json(
        { error: "ORGANIZATION_REQUEST_FAILED", message },
        { status: backendRes.status },
      );
    }

    const parsed = OrganizationListResponseSchema.safeParse(data);
    if (!parsed.success) {
      console.error(
        "[ORGANIZATION API] Invalid organization list response:",
        parsed.error.issues,
      );
      return NextResponse.json(
        {
          error: "INVALID_UPSTREAM_RESPONSE",
          message: "The organization service returned an invalid response.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(parsed.data);
  } catch (error) {
    console.error("Error in organization proxy GET:", error);
    return NextResponse.json(
      {
        error: "ORGANIZATION_PROXY_ERROR",
        message: "Unable to connect to the organization service.",
      },
      { status: 500 },
    );
  }
}
