import { apiUrl } from '@/helpers/dictionary';
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function GET(request: NextRequest) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized. Missing token." }, { status: 401 });
    }

    const query = request.nextUrl.searchParams;
    const scanId = query.get("scanId");
    const endpoint = scanId ? "/api/scan" : "/api/scan/last";
    const upstreamUrl = new URL(endpoint, apiUrl);
    query.forEach((value, key) => upstreamUrl.searchParams.append(key, value));

    const response = await fetch(upstreamUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error en proxy GET /api/scan:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 502 }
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
        { status: 401 }
      );
    }

    const body = await request.json();
    let requestBody = { ...body };

    if (JWT_SECRET.length > 0) {
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        const jwtPayload = payload as Record<string, unknown>;
        const tenantType = String(
          jwtPayload.tenant_type ?? jwtPayload.tenantType ?? ""
        );
        const organizationDomain = String(
          jwtPayload.organizationDomain ??
          jwtPayload.organization_domain ??
          (typeof jwtPayload.organization === "object" && jwtPayload.organization !== null
            ? (jwtPayload.organization as Record<string, unknown>).domain ?? ""
            : "") ??
          ""
        );

        if (["company_internal", "internal_owner"].includes(tenantType) && organizationDomain) {
          requestBody = {
            ...requestBody,
            target: organizationDomain,
          };
        }
      } catch {
      }
    }

    const res = await fetch(`${apiUrl}/api/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy /api/scan:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 500 }
    );
  }
}
