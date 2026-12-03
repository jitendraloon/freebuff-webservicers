import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  getOAuthCredentials,
  isOAuthProvider,
  resolveAppOrigin,
} from "@/server/auth/oauth";

const OAUTH_STATE_COOKIE = "ws_oauth_state";
const OAUTH_NEXT_COOKIE = "ws_oauth_next";

/** Only allow same-site relative redirects (no open redirect). */
function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/** GET /api/auth/oauth/[provider] — begin the SSO flow. */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const origin = resolveAppOrigin(request.url);
  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toLowerCase();
  const next = safeNext(request.nextUrl.searchParams.get("next"));

  if (!isOAuthProvider(provider)) {
    return NextResponse.redirect(new URL(`/login?error=oauth_unsupported_provider`, origin));
  }

  const credentials = await getOAuthCredentials(provider);
  if (!credentials) {
    return NextResponse.redirect(new URL(`/login?error=oauth_not_configured`, origin));
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;

  let authorizeUrl: string;
  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: credentials.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
    });
    authorizeUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else {
    const params = new URLSearchParams({
      client_id: credentials.clientId,
      redirect_uri: redirectUri,
      scope: "user:email",
      state,
    });
    authorizeUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  if (next) {
    response.cookies.set(OAUTH_NEXT_COOKIE, next, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
  }
  return response;
}