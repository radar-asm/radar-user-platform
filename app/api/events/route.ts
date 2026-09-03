import { apiUrl } from "@/helpers/api";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado. Token inexistente." },
        { status: 401 }
      );
    }

    // AbortController para propagar la cancelación
    const controller = new AbortController();

    // Si el cliente del navegador cancela la Request (F5, cierre de pestaña, VPN drop)
    request.signal.addEventListener("abort", () => {
      controller.abort();
    });

    const backendRes = await fetch(`${apiUrl}/api/events`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `auth_token=${token}`,
        Accept: "text/event-stream",
      },
      cache: "no-store",
      signal: controller.signal, // 👈 VITAL: aborta el fetch al backend si el cliente corta
    });

    if (!backendRes.ok || !backendRes.body) {
      return new Response("Error al conectar con el stream", { status: backendRes.status });
    }

    const { readable, writable } = new TransformStream();

    // Redirigimos el stream y capturamos cancelaciones
    backendRes.body.pipeTo(writable).catch((err) => {
      if (err.name !== "AbortError") {
        console.error("[SSE Proxy Pipe Error]:", err);
      }
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error: any) {
    if (error.name === "AbortError") {
      // Cancelación normal por F5 o cierre de cliente
      return new Response(null, { status: 499 });
    }
    console.error("Error en proxy SSE /api/events:", error);
    return NextResponse.json(
      { error: "Error al conectar con el stream de eventos" },
      { status: 500 }
    );
  }
}