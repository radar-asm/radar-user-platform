import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  console.log("GET /api/organizations called");
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado. Token inexistente." },
        { status: 401 }
      );
    }

    const backendRes = await fetch(`${apiUrl}/api/my-organizations`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(data, { status: backendRes.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy SSE /api/organizations:", error);
    return NextResponse.json(
      { error: "Error al conectar con el stream de organizaciones" },
      { status: 500 }
    );
  }
} 