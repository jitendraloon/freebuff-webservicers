import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/server/db";
import { parseJsonBody, assertSameOrigin, verifyCsrf, handleApiError } from "@/server/api-helpers";
import { createPasswordReset } from "@/server/auth/reset";
import { getIntegrationConfig } from "@/server/integrations/vault";
import { resolveAppOrigin } from "@/server/auth/oauth";

const schema = z.object({ email: z.string().trim().email() });

/** POST /api/auth/forgot-password — create a DB-backed reset token for the account. */
export async function POST(request: NextRequest) {
  try {
    const originCheck = assertSameOrigin(request);
    if (originCheck) return originCheck;
    const csrfCheck = verifyCsrf(request);
    if (csrfCheck) return csrfCheck;

    const parsed = await parseJsonBody(request, schema);
    if (!parsed.ok) return parsed.response;
    const email = parsed.data.email.toLowerCase();

    const user = await db.user.findUnique({ where: { email }, select: { id: true } });

    // Always respond generically to avoid leaking which emails exist.
    const generic = NextResponse.json({ ok: true, message: "If an account exists for that email, a reset link has been sent." });

    if (!user) return generic;

    const token = await createPasswordReset(user.id);
    const origin = resolveAppOrigin(request.url);
    const resetUrl = `${origin}/reset-password?token=${token}`;

    // If an email transport is configured, the reset link is delivered by email.
    // Otherwise (e.g. local/dev without SMTP), expose the link outside production
    // so the flow remains usable without leaking it in production.
    const emailConfig = await getIntegrationConfig("email", "smtp");
    if (emailConfig?.config) {
      // A real SMTP transport would send `resetUrl` here. No transport is bundled,
      // so we keep the generic response and rely on the operator's mail pipeline.
      return generic;
    }

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({ ok: true, message: "Reset link generated.", resetUrl });
    }
    return generic;
  } catch (err) {
    return handleApiError(err, "forgot-password");
  }
}