import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const PAGINATION_KEYS = [
  "subdomainsPage",
  "portsPage",
  "ipsPage",
  "changesPage",
  "pageSize",
] as const;

export async function GET(request: NextRequest) {
  try {
    const rawOrganizationId = request.nextUrl.searchParams.get("orgId");
    if (!rawOrganizationId || !/^[1-9]\d*$/.test(rawOrganizationId)) {
      return NextResponse.json(
        { error: "A valid orgId query parameter is required." },
        { status: 400 },
      );
    }

    const organizationId = Number(rawOrganizationId);
    if (!Number.isSafeInteger(organizationId)) {
      return NextResponse.json(
        { error: "A valid orgId query parameter is required." },
        { status: 400 },
      );
    }

    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const upstreamUrl = new URL("/api/org/actionable-findings", apiUrl);
    upstreamUrl.searchParams.set("orgId", String(organizationId));
    for (const key of PAGINATION_KEYS) {
      const value = request.nextUrl.searchParams.get(key);
      if (value !== null) upstreamUrl.searchParams.set(key, value);
    }

    const response = await fetch(upstreamUrl, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const body: unknown = await response.json().catch(() => null);
    return NextResponse.json(body, { status: response.status });
  } catch (error: unknown) {
    console.error("[Actionable Findings Proxy] Request failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve actionable findings." },
      { status: 502 },
    );
  }
}
