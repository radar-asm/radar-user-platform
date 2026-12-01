import { apiUrl } from "@/helpers/dictionary";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("scanId");

    if (!id) {
      return NextResponse.json(
        { error: "The required 'scanId' parameter is missing." },
        { status: 400 },
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 },
      );
    }

    const res = await fetch(`${apiUrl}/api/scan/host?scanId=${id}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data: unknown = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy /api/scanById:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 500 },
    );
  }
}
