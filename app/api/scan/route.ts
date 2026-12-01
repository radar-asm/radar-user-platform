import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth/session";
import { StartScanRequestSchema } from "@/components/(platform)/dashboard/scannerContracts";

export async function GET(request: NextRequest) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const query = request.nextUrl.searchParams;
    const scanId = query.get("scanId");
    const endpoint = scanId ? "/api/scan" : "/api/scan/last";
    const upstreamUrl = new URL(endpoint, apiUrl);
    query.forEach((value, key) => {
      upstreamUrl.searchParams.append(key, value);
    });

    const response = await fetch(upstreamUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data: unknown = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error en proxy GET /api/scan:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const rawBody: unknown = await request.json().catch(() => null);
    const parsedBody = StartScanRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "INVALID_SCAN_REQUEST", message: parsedBody.error.issues },
        { status: 400 },
      );
    }
    const requestBody = await applyOrganizationScope(token, parsedBody.data);

    const res = await fetch(`${apiUrl}/api/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const data: unknown = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy /api/scan:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 500 },
    );
  }
}

async function applyOrganizationScope(
  token: string,
  requestBody: { target: string; isOsintMode: boolean },
): Promise<{ target: string; isOsintMode: boolean }> {
  const claims = await verifySessionToken(token);
  const organizationDomain =
    claims?.organizationDomain ??
    claims?.organization_domain ??
    claims?.organization?.domain;

  if (claims?.tenant_type !== "company_internal" || !organizationDomain) {
    return requestBody;
  }

  return { ...requestBody, target: organizationDomain };
}
