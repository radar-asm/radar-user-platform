import { apiUrl } from "@/helpers/dictionary";
import { cookies } from "next/headers";

import { NextRequest, NextResponse } from "next/server";

async function createReportHeaders(request: NextRequest): Promise<Headers> {
  const token = (await cookies()).get("auth_token")?.value;
  const headers = new Headers();
  const authorizationHeader = token
    ? `Bearer ${token}`
    : request.headers.get("authorization");
  if (authorizationHeader) headers.set("Authorization", authorizationHeader);

  const cookieHeader = token
    ? `auth_token=${token}`
    : request.headers.get("cookie");
  if (cookieHeader) headers.set("Cookie", cookieHeader);
  return headers;
}

async function createReportErrorResponse(
  upstream: Response,
): Promise<NextResponse> {
  const contentType = upstream.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const errorData: unknown = await upstream.json();
    return NextResponse.json(errorData, { status: upstream.status });
  }

  return NextResponse.json(
    { error: "La API no pudo generar el reporte." },
    { status: upstream.status },
  );
}

export async function GET(request: NextRequest) {
  const scanId = request.nextUrl.searchParams.get("scanId");

  if (!scanId) {
    return NextResponse.json({ error: "Falta scanId." }, { status: 400 });
  }

  try {
    const headers = await createReportHeaders(request);
    const targetUrl = `${apiUrl}/api/scan/report?scanId=${encodeURIComponent(scanId)}`;

    const upstream = await fetch(targetUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!upstream.ok) {
      // Intentar extraer el mensaje de error si el backend responde con JSON
      return await createReportErrorResponse(upstream);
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
      { status: 502 },
    );
  }
}
