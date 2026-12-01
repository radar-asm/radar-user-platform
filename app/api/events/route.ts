import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Missing token." },
        { status: 401 },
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
        "Accept-Encoding": "identity",
      },
      cache: "no-store",
      signal: controller.signal, // aborta el fetch al backend si el cliente corta
    });

    if (!backendRes.ok || !backendRes.body) {
      return new Response("Unable to connect to the event stream", {
        status: backendRes.status,
      });
    }

    return new Response(backendRes.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Content-Encoding": "identity",
        "X-Content-Type-Options": "nosniff",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    console.error("Error en proxy SSE /api/events:", error);
    return NextResponse.json(
      { error: "Unable to connect to the event stream" },
      { status: 500 },
    );
  }
}
