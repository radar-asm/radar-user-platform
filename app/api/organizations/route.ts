import {apiUrl} from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Fuerza a Next.js a no cachear ni almacenar en buffer esta ruta
export async function GET(request: Request) {
  console.log("GET /api/organizations called");
  try {
    // 1. Extraemos la cookie de autenticación
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado. Token inexistente." },
        { status: 401 }
      );
    }

    // 2. Conectamos al backend en Bun pasando el Token Bearer
    const backendRes = await fetch(`${apiUrl}/api/my-organizations`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      // VITAL: Deshabilita el cache interno de Next.js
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