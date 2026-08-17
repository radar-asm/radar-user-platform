// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Extraemos la cookie httpOnly
  const token = request.cookies.get("auth_token")?.value;

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isProtectedPage = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
const isGuestOnlyPage = pathname === "/" || pathname === "/login" || pathname === "/signup";
  let isValidToken = false;

  if (token && JWT_SECRET.length > 0) {
    try {
      // Verificación nativa, rápida y segura en Edge Runtime
      await jwtVerify(token, JWT_SECRET);
      isValidToken = true;
    } catch {
      isValidToken = false;
    }
  }

  // Redirecciones
  if (isAuthPage && isValidToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  // Redirección: Si está logueado e intenta entrar a /, /login o /signup -> al Dashboard
  if (isGuestOnlyPage && isValidToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isProtectedPage && !isValidToken) {
    // Si la cookie expiró o la manipularon, limpiamos la cookie y mandamos a login
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_token");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/","/dashboard/:path*", "/login", "/signup"],
};