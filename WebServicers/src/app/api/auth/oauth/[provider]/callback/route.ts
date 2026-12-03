import { NextResponse, type NextRequest } from "next/server";
import {
  getOAuthCredentials,
  isOAuthProvider,
  resolveAppOrigin,
  type OAuthProvider,
} from "@/server/auth/oauth";
import { createSession } from "@/server/auth/session";
import { encrypt, safeEqual } from "@/server/crypto";
import { db } from "@/server/db";
import { writeAuditLog } from "@/server/api-helpers";

const OAUTH_STATE_COOKIE = "ws_oauth_state";
const OAUTH_NEXT_COOKIE = "ws_oauth_next";

function safeNext(value: string | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

interface Profile {
  providerAccountId: string;
  email: string;
  name: string;
}

function errorRedirect(origin: string, code: string): NextResponse {
  const url = new URL("/login", origin);
  url.searchParams.set("error", code);
  const res = NextResponse.redirect(url);
  res.cookies.delete(OAUTH_STATE_COOKIE);
  return res;
}

function verifyState(cookieValue: string | undefined, provider: OAuthProvider, state: string): boolean {
  if (!cookieValue || !state) return false;
  return safeEqual(cookieValue, `${provider}:${state}`);
}

async function exchangeCode(
  provider: OAuthProvider,
  credentials: { clientId: string; clientSecret: string },
  code: string,
  redirectUri: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    code,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
  const tokenUrl =
    provider === "google"
      ? "https://oauth2.googleapis.com/token"
      : "https://github.com/login/oauth/access_token";
  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: body.toString(),
  });
  if (!res.ok) throw new Error(`Token exchange failed (${res.status})`);
  return (await res.json()) as TokenResponse;
}

async function fetchProfile(provider: OAuthProvider, accessToken: string): Promise<Profile | null> {
  if (provider === "google") {
    const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string; email?: string; name?: string };
    if (!data.id || !data.email) return null;
    return {
      providerAccountId: String(data.id),
      email: data.email.trim().toLowerCase(),
      name: data.name?.trim() || data.email.split("@")[0],
    };
  }

  // GitHub
  const userRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
  });
  if (!userRes.ok) return null;
  const userData = (await userRes.json()) as { id?: number | string; name?: string | null; login?: string; email?: string | null };

  let email = userData.email?.trim().toLowerCase() ?? null;
  if (!email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
    });
    if (emailsRes.ok) {
      const emails = (await emailsRes.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
      const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified) ?? emails[0];
      email = primary?.email?.trim().toLowerCase() ?? null;
    }
  }
  if (!userData.id || !email) return null;
  return {
    providerAccountId: String(userData.id),
    email,
    name: userData.name?.trim() || userData.login?.trim() || email.split("@")[0],
  };
}

/** GET /api/auth/oauth/[provider]/callback — complete the SSO flow. */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const origin = resolveAppOrigin(request.url);
  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toLowerCase();

  if (!isOAuthProvider(provider)) return errorRedirect(origin, "oauth_unsupported_provider");

  const oauthError = request.nextUrl.searchParams.get("error");
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state") ?? "";
  const stateCookie = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (oauthError || !code || !verifyState(stateCookie, provider, state)) {
    return errorRedirect(origin, "oauth_state_invalid");
  }

  try {
    const credentials = await getOAuthCredentials(provider);
    if (!credentials) return errorRedirect(origin, "oauth_not_configured");

    const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;
    const token = await exchangeCode(provider, credentials, code, redirectUri);
    if (!token.access_token) return errorRedirect(origin, "oauth_token_missing");

    const profile = await fetchProfile(provider, token.access_token);
    if (!profile) return errorRedirect(origin, "oauth_profile_failed");

    const accessTokenEnc = encrypt(token.access_token);
    const refreshTokenEnc = token.refresh_token ? encrypt(token.refresh_token) : null;
    const expiresAt = token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null;

    const existing = await db.oAuthAccount.findUnique({
      where: { provider_providerAccountId: { provider, providerAccountId: profile.providerAccountId } },
      include: { user: true },
    });

    let user = existing?.user ?? null;

    if (existing) {
      await db.oAuthAccount.update({
        where: { id: existing.id },
        data: { accessTokenEnc, refreshTokenEnc, expiresAt },
      });
    } else {
      user = await db.user.findUnique({ where: { email: profile.email } });
      if (!user) {
        user = await db.user.create({
          data: {
            name: profile.name,
            email: profile.email,
            role: "USER",
            status: "ACTIVE",
            emailVerifiedAt: new Date(),
          },
        });
      }
      await db.oAuthAccount.create({
        data: {
          userId: user.id,
          provider,
          providerAccountId: profile.providerAccountId,
          accessTokenEnc,
          refreshTokenEnc,
          expiresAt,
        },
      });
    }

    if (!user || user.status !== "ACTIVE") return errorRedirect(origin, "account_suspended");

    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), ...(user.emailVerifiedAt ? {} : { emailVerifiedAt: new Date() }) },
    });

    await createSession(user.id);
    await writeAuditLog({
      actorType: user.role === "ADMIN" ? "ADMIN" : "USER",
      actorId: user.id,
      action: "AUTH_OAUTH_LOGIN",
      targetType: "User",
      targetId: user.id,
      metadata: { provider },
      ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: request.headers.get("user-agent"),
    });

    const next = safeNext(request.cookies.get(OAUTH_NEXT_COOKIE)?.value);
    const destination =
      next ?? (user.role === "ADMIN" || user.role === "STAFF" ? "/admin" : "/dashboard");
    const response = NextResponse.redirect(new URL(destination, origin));
    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.delete(OAUTH_NEXT_COOKIE);
    return response;
  } catch (err) {
    console.error(`[auth/oauth/${provider}/callback]`, err);
    return errorRedirect(origin, "oauth_callback_failed");
  }
}