import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // 1. Extraemos la cookie de sesión (ajustá "session_cookie" al nombre real de tu cookie)
  console.log("requests",request)
  const session = request.cookies.get("auth_token")?.value;
  console.log("session",session)
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === "/login" || pathname === "/signup"|| pathname==="/" ;

  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const isProtectedPage = pathname.startsWith("/dashboard") || pathname.startsWith("/api/scan");
  
  if (!session && isProtectedPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*", 
    "/login", 
    "/signup", 
    "/api/scan/:path*",
    "/"
  ],
};
