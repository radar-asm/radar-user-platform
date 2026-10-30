import { cookies } from "next/headers";
import { apiUrl } from '@/helpers/dictionary';

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const scanId = request.nextUrl.searchParams.get("scanId");
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!scanId) {
    return NextResponse.json({ error: "Falta scanId." }, { status: 400 });
  }



  const headers = new Headers();

  // Construcción de Authorization
  const authorizationHeader = token
    ? `Bearer ${token}`
    : request.headers.get("authorization");

  if (authorizationHeader) {
    headers.set("Authorization", authorizationHeader);
  }

  // Construcción de Cookie
  const cookieHeader = token
    ? `auth_token=${token}`
    : request.headers.get("cookie");

  if (cookieHeader) {
    headers.set("Cookie", cookieHeader);
  }

  try {
    const targetUrl = `${apiUrl}/api/scan/report?scanId=${encodeURIComponent(scanId)}`;

    const upstream = await fetch(targetUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!upstream.ok) {
      // Intentar extraer el mensaje de error si el backend responde con JSON
      const contentType = upstream.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const errorData = await upstream.json();
        return NextResponse.json(errorData, { status: upstream.status });
      }

      return NextResponse.json(
        { error: "La API no pudo generar el reporte." },
        { status: upstream.status }
      );
    }

    const responseHeaders = new Headers({
      "Content-Type": upstream.headers.get("content-type") ?? "application/pdf",
      "Cache-Control": "no-store",
    });

    const disposition = upstream.headers.get("content-disposition");
    if (disposition) {
      responseHeaders.set("Content-Disposition", disposition);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Error en proxy GET /api/scan/report:", error);
    return NextResponse.json(
      { error: "No se pudo conectar con la API." },
      { status: 502 }
    );
  }
}