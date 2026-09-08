import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    const bodyData = await request.json();
    const { searchParams } = new URL(request.url);
    const orgId = bodyData.orgId;

    const targetUrl = new URL(`${apiUrl}/api/org/invite`);
    if (orgId) {
      targetUrl.searchParams.set("orgId", String(orgId));
    }

    const backendRes = await fetch(targetUrl.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
      },
      body: JSON.stringify(bodyData),
      cache: "no-store",
    });

    console.log(backendRes)
    const data = await backendRes.json();
    console.log(data)

    if (!backendRes.ok) {
      return NextResponse.json(data, { status: backendRes.status });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error en proxy POST /api/organization/add:", error);
    return NextResponse.json(
      { error: "Error interno en el proxy de invitaciones" },
      { status: 500 }
    );
  }
}