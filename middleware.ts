
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/session";


export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("auth_token")?.value;

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isProtectedPage = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
const isGuestOnlyPage = pathname === "/" || pathname === "/login" || pathname === "/signup";
  const isValidToken = token ? Boolean(await verifySessionToken(token)) : false;

  
  if (isAuthPage && isValidToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (isGuestOnlyPage && isValidToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isProtectedPage && !isValidToken) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_token");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/","/dashboard/:path*", "/login", "/signup"],
};