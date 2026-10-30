
import { apiUrl } from '@/helpers/dictionary';
import { NextResponse } from "next/server";

export async function GET(request: Request) {

  try {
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