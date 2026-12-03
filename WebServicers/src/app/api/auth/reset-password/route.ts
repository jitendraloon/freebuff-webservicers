import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { parseJsonBody, assertSameOrigin, verifyCsrf, handleApiError } from "@/server/api-helpers";
import { consumePasswordReset } from "@/server/auth/reset";

const schema = z.object({
  token: z.string().min(16),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
});

/** POST /api/auth/reset-password — consume a reset token and set a new password. */
export async function POST(request: NextRequest) {
  try {
    const originCheck = assertSameOrigin(request);
    if (originCheck) return originCheck;
    const csrfCheck = verifyCsrf(request);
    if (csrfCheck) return csrfCheck;

    const parsed = await parseJsonBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const result = await consumePasswordReset(parsed.data.token, parsed.data.password);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, message: "Password updated. You can now sign in." });
  } catch (err) {
    return handleApiError(err, "reset-password");
  }
}