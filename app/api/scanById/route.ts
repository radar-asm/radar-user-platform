// app/api/scan/route.ts
import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("scanId");

    if (!id) {
      return NextResponse.json(
        { error: "The required 'scanId' parameter is missing." },
        { status: 400 }
      );
    }

    // 2. Obtenemos las cookies
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 }
      );
    }

    // 💡 3. Le pegamos al backend de Bun enviando el id que recibimos
    const res = await fetch(`${apiUrl}/api/scan/host?scanId=${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy /api/scanById:", error);
    return NextResponse.json(
      { error: "Unable to communicate with the scanning server" },
      { status: 500 }
    );
  }
}