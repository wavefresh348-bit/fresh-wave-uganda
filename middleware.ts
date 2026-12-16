import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // 1. If the user is not logged in and tries to access a protected page, send to login
  if (!token) {
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/checkout")) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 2. Extract the user's role
  const userRole = token.role as string;

  // 3. Role-Based Access Control (RBAC)
  // Block CUSTOMERS from accessing admin, farmer, trader, or agent dashboards
  if (pathname.startsWith("/dashboard/admin") && userRole !== "ADMIN" && userRole !== "SUPPORT") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (pathname.startsWith("/dashboard/farmer") && userRole !== "FARMER") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (pathname.startsWith("/dashboard/trader") && userRole !== "TRADER") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (pathname.startsWith("/dashboard/agent") && userRole !== "AGENT") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // If they pass all checks, let them through
  return NextResponse.next();
}

// Tell Next.js which routes this middleware should run on
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout/:path*",
  ],
};