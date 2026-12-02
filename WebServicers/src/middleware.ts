import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

/**
 * Edge middleware: coarse gate only.
 * Redirects unauthenticated users away from /dashboard and /admin.
 * Fine-grained role checks happen server-side via requireAuth(roles).
 */
const PUBLIC_PREFIXES = ["/", "/login", "/register", "/forgot-password", "/reset-password", "/services", "/blog", "/kb", "/help", "/contact", "/talk-to-an-expert", "/about", "/pricing", "/privacy", "/terms", "/cookies", "/cookie-settings", "/sitemap", "/api/auth", "/api/health"];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PREFIXES.includes(pathname)) return true;
  if (pathname.startsWith("/services/") || pathname.startsWith("/blog/") || pathname.startsWith("/kb/")) return true;
  if (pathname.startsWith("/_next/") || pathname.startsWith("/images/") || pathname.startsWith("/fonts/")) return true;
  if (pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|avif|woff|woff2|ttf|css|js)$/)) return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!hasSession && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};