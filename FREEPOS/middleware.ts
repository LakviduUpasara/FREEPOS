import { isMaintenanceModeEnabled } from "@/config/maintenance";
import { FORBIDDEN_ROUTE, LOGIN_ROUTE, MAINTENANCE_ROUTE } from "@/constants/navigation";
import { getAuthCookieName, verifyAuthToken } from "@/lib/auth";
import { canAccessRoute } from "@/lib/permissions";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = [LOGIN_ROUTE, FORBIDDEN_ROUTE, MAINTENANCE_ROUTE];

function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isMaintenanceModeEnabled()) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json(
        { message: "System is currently under maintenance." },
        { status: 503 }
      );
    }

    if (pathname !== MAINTENANCE_ROUTE) {
      return NextResponse.rewrite(new URL(MAINTENANCE_ROUTE, req.url));
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  const token = req.cookies.get(getAuthCookieName())?.value;
  if (!token) {
    if (isPublicRoute(pathname)) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL(LOGIN_ROUTE, req.url));
  }

  try {
    const payload = await verifyAuthToken(token);

    if (pathname === LOGIN_ROUTE) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    if (isPublicRoute(pathname)) {
      return NextResponse.next();
    }

    if (!canAccessRoute(payload.role, pathname)) {
      return NextResponse.redirect(new URL(FORBIDDEN_ROUTE, req.url));
    }
  } catch {
    const response = NextResponse.redirect(new URL(LOGIN_ROUTE, req.url));
    response.cookies.set(getAuthCookieName(), "", { maxAge: 0, path: "/" });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
