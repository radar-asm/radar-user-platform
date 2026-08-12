import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Fuerza a Next.js a no cachear ni almacenar en buffer esta ruta
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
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
    const backendRes = await fetch(`${apiUrl}/api/events`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      // VITAL: Deshabilita el cache interno de Next.js
      cache: "no-store",
    });

    if (!backendRes.ok) {
      return new Response(backendRes.body, { status: backendRes.status });
    }

    // 3. Tubería directa (Pipe): Reenviamos el ReadableStream del backend al frontend sin tocarlo
    return new Response(backendRes.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no", // Desactiva buffering si usas Nginx
      },
    });
  } catch (error) {
    console.error("Error en proxy SSE /api/events:", error);
    return NextResponse.json(
      { error: "Error al conectar con el stream de eventos" },
      { status: 500 }
    );
  }
}