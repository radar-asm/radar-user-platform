
// app/api/scan/route.ts
import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // 1. Obtenemos las cookies en Next.js Server Side
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado. Token inexistente." },
        { status: 401 }
      );
    }

    // 2. Extraemos el body enviado desde el cliente (target)
    const body = await request.json();

    const res = await fetch(`${apiUrl}/api/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, 
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy /api/scan:", error);
    return NextResponse.json(
      { error: "Error al comunicarse con el servidor de escaneo" },
      { status: 500 }
    );
  }
}
