import {apiUrl} from "@/helpers/api";
import { NextResponse } from "next/server";

// Fuerza a Next.js a no cachear ni almacenar en buffer esta ruta
export async function GET(request: Request) {

  try {

    // 2. Conectamos al backend en Bun pasando el Token Bearer
    const backendRes = await fetch(`${apiUrl}/api/delta/global`, {
      method: "GET",
      headers: {   
        "Content-Type": "application/json",
      },
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
     return NextResponse.json(data, { status: backendRes.status });
    }

     return NextResponse.json(data);
  } catch (error) {
    console.error("Error en proxy SSE /api/organizations:", error);
    return NextResponse.json(
      { error: "Unable to connect to the organization stream" },
      { status: 500 }
    );
  }
} 