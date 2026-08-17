import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiUrl } from "@/helpers/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized", message: "No se encontró token de acceso." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const response = await fetch(`${apiUrl}/api/org/validation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in /api/validation:", error);
    return NextResponse.json(
      { error: "Validation request failed", message: "Error al solicitar validación." },
      { status: 500 },
    );
  }
}
