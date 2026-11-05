import { apiUrl } from '@/helpers/dictionary';
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const res = await fetch(`${apiUrl}/api/user/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const token = data.token;

  const response = NextResponse.json({
    user: data.user,
    token,
  });

  response.cookies.set("auth_token", token, {
    httpOnly: true,                                // Inaccesible desde JavaScript
    secure: process.env.NODE_ENV === "production", // Solo HTTPS en prod
    sameSite: "lax",                               // Previene CSRF básico
    path: "/",
    maxAge: 60 * 60 * 24 * 7,                      // 7 días 
  });

  return response;
}