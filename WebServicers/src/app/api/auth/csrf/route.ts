import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CSRF_COOKIE_NAME } from "@/lib/constants";

/**
 * GET /api/auth/csrf — ensure a CSRF cookie exists and return its value.
 * Used by the SPA to bootstrap the double-submit token after login.
 */
export async function GET() {
  const cookieStore = await cookies();
  let token = cookieStore.get(CSRF_COOKIE_NAME)?.value;
  if (!token) {
    token = crypto.randomBytes(24).toString("hex");
    cookieStore.set(CSRF_COOKIE_NAME, token, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return NextResponse.json({ ok: true, csrfToken: token });
}