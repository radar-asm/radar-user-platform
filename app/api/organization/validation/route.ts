import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    const bodyData = await request.json();
    const { searchParams } = new URL(request.url);
    const orgDomain = searchParams.get("org");
    const targetUrl = new URL(`${apiUrl}/api/org/validation`);

    if (orgDomain) {
      targetUrl.searchParams.set("orgId", orgDomain);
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
    console.error("Error en proxy POST /api/organization/validation", error);
    return NextResponse.json(
      { error: "Internal organization validation proxy error" },
      { status: 500 }
    );
  }
}